import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendCompletedTransferEmails } from "@/lib/mail/transfers";
import { formatMoney, maskAccountNumber } from "@/lib/transfers/formatters";
import {
  getOwnedSourceAccount,
  getRecipientAccount,
} from "@/lib/transfers/account-queries";
import { createTransferAuditLog } from "@/lib/transfers/audit";
import { TransferServiceError } from "@/lib/transfers/errors";
import { hashRequest, reserveIdempotency, completeIdempotency } from "@/lib/transfers/idempotency";
import { postInternalTransferLedger } from "@/lib/transfers/ledger-service";
import {
  assertDifferentAccounts,
  assertTransferAccountEligible,
} from "@/lib/transfers/permissions";
import type {
  TransferConfirmationInput,
  TransferConfirmationResult,
} from "@/lib/transfers/types";
import { verifyTransferQuoteToken } from "@/lib/transfers/quote-service";

function reference(): string {
  return `NVR-${Date.now()}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function executeInternalTransfer(
  input: TransferConfirmationInput,
): Promise<TransferConfirmationResult> {
  const quote = verifyTransferQuoteToken(input.quoteToken);

  if (quote.userId !== input.userId) {
    throw new TransferServiceError("QUOTE_OWNER_MISMATCH", "This quote does not belong to you.", 403);
  }

  const requestHash = hashRequest({
    userId: input.userId,
    quoteId: quote.quoteId,
    amount: quote.amount,
    source: quote.sourceAccountId,
    recipient: quote.recipientAccountId,
  });

  const reserved = await reserveIdempotency({
    key: input.idempotencyKey,
    scope: "internal-transfer",
    requestHash,
  });

  if (reserved.responseBody && reserved.responseStatus === 200) {
    return reserved.responseBody as unknown as TransferConfirmationResult;
  }

  const [source, recipient] = await Promise.all([
    getOwnedSourceAccount(input.userId, quote.sourceAccountId),
    getRecipientAccount(quote.recipientAccountId),
  ]);

  assertTransferAccountEligible(source, "source");
  assertTransferAccountEligible(recipient, "recipient");
  assertDifferentAccounts(source.id, recipient.id);

  const amount = new Prisma.Decimal(quote.amount);
  const totalDebit = new Prisma.Decimal(quote.totalDebit);

  if (source.currency !== quote.currency || recipient.currency !== quote.currency) {
    throw new TransferServiceError("CURRENCY_MISMATCH", "Account currencies do not match.", 422);
  }

  const transferReference = reference();

  const result = await prisma.$transaction(async (tx) => {
    const freshSource = await tx.account.findUnique({
      where: { id: source.id },
      select: { availableBalance: true, currentBalance: true },
    });

    if (!freshSource || freshSource.availableBalance.lessThan(totalDebit)) {
      throw new TransferServiceError(
        "INSUFFICIENT_BALANCE",
        "Your available balance is no longer sufficient.",
        409,
      );
    }

    const journal = await postInternalTransferLedger(tx, {
      sourceLedgerAccountId: source.ledgerAccountId,
      recipientLedgerAccountId: recipient.ledgerAccountId,
      amount,
      currency: quote.currency,
      reference: transferReference,
      idempotencyKey: input.idempotencyKey,
      description: `Novera internal transfer ${transferReference}`,
    });

    const transaction = await tx.transaction.create({
      data: {
        journalEntryId: journal.id,
        initiatedById: input.userId,
        fromAccountId: source.id,
        toAccountId: recipient.id,
        reference: transferReference,
        idempotencyKey: input.idempotencyKey,
        type: "INTERNAL_TRANSFER",
        status: "COMPLETED",
        direction: "INTERNAL",
        amount,
        currency: quote.currency,
        feeAmount: new Prisma.Decimal(quote.fee),
        authorizedAt: new Date(),
        completedAt: new Date(),
        description: "Instant Novera transfer",
      },
    });

    const transfer = await tx.transfer.create({
      data: {
        transactionId: transaction.id,
        createdById: input.userId,
        fromAccountId: source.id,
        toAccountId: recipient.id,
        type: "INTERNAL",
        status: "COMPLETED",
        amount,
        currency: quote.currency,
        feeAmount: new Prisma.Decimal(quote.fee),
        beneficiaryName: [
          recipient.user.firstName,
          recipient.user.middleName,
          recipient.user.lastName,
        ].filter(Boolean).join(" "),
        beneficiaryIban: recipient.iban,
        beneficiaryBic: recipient.bic,
        beneficiaryCountry: "DE",
        processedAt: new Date(),
        completedAt: new Date(),
      },
    });

    await tx.account.update({
      where: { id: source.id },
      data: {
        availableBalance: { decrement: totalDebit },
        currentBalance: { decrement: totalDebit },
      },
    });

    await tx.account.update({
      where: { id: recipient.id },
      data: {
        availableBalance: { increment: amount },
        currentBalance: { increment: amount },
      },
    });

    await tx.notification.createMany({
      data: [
        {
          userId: source.userId,
          type: "TRANSFER",
          channel: "IN_APP",
          status: "SENT",
          title: "Transfer completed",
          body: `${quote.amount} ${quote.currency} was sent successfully.`,
          data: { transferId: transfer.id, reference: transferReference },
          sentAt: new Date(),
        },
        {
          userId: recipient.userId,
          type: "TRANSFER",
          channel: "IN_APP",
          status: "SENT",
          title: "Money received",
          body: `${quote.amount} ${quote.currency} was credited to your account.`,
          data: { transferId: transfer.id, reference: transferReference },
          sentAt: new Date(),
        },
      ],
    });

    return {
      transferId: transfer.id,
      transactionId: transaction.id,
      reference: transferReference,
      status: transfer.status,
      amount: transfer.amount.toString(),
      currency: transfer.currency,
      completedAt: transfer.completedAt?.toISOString() ?? null,
    } satisfies TransferConfirmationResult;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

  await completeIdempotency(input.idempotencyKey, 200, result);
  await createTransferAuditLog({
    userId: input.userId,
    action: "TRANSFER_COMPLETED",
    entityId: result.transferId,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
    metadata: {
      reference: result.reference,
      amount: result.amount,
      currency: result.currency,
    },
  });

  const completedAt =
    result.completedAt ?? new Date().toISOString();

  const emailResult = await sendCompletedTransferEmails({
    sender: {
      firstName: source.user.firstName,
      fullName: [
        source.user.firstName,
        source.user.middleName,
        source.user.lastName,
      ]
        .filter(Boolean)
        .join(" "),
      email: source.user.email,
      maskedAccount: maskAccountNumber(
        source.accountNumber,
      ),
    },
    recipient: {
      firstName: recipient.user.firstName,
      fullName: [
        recipient.user.firstName,
        recipient.user.middleName,
        recipient.user.lastName,
      ]
        .filter(Boolean)
        .join(" "),
      email: recipient.user.email,
      maskedAccount: maskAccountNumber(
        recipient.accountNumber,
      ),
    },
    amount: result.amount,
    currency: result.currency,
    formattedAmount: formatMoney(
      result.amount,
      result.currency,
    ),
    reference: result.reference,
    transferId: result.transferId,
    completedAt,
  });

  if (
    !emailResult.sender.success ||
    !emailResult.recipient.success
  ) {
    console.error(
      "[TRANSFER_EMAIL_DELIVERY_ERROR]",
      emailResult,
    );
  }

  return result;
}

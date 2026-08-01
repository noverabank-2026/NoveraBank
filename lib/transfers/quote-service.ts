import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { TRANSFER_QUOTE_TTL_SECONDS } from "@/lib/transfers/constants";
import { TransferServiceError } from "@/lib/transfers/errors";
import { formatMoney } from "@/lib/transfers/formatters";
import {
  getOwnedSourceAccount,
  getRecipientAccount,
} from "@/lib/transfers/account-queries";
import {
  assertDifferentAccounts,
  assertTransferAccountEligible,
} from "@/lib/transfers/permissions";
import type { TransferQuote, TransferQuotePayload } from "@/lib/transfers/types";

function secret(): string {
  const value = process.env.TRANSFER_QUOTE_SECRET?.trim();
  if (!value) {
    throw new Error("TRANSFER_QUOTE_SECRET is not configured.");
  }
  return value;
}

function encode(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function verifyTransferQuoteToken(token: string): TransferQuotePayload {
  const [payloadPart, signaturePart] = token.split(".");
  if (!payloadPart || !signaturePart) {
    throw new TransferServiceError("INVALID_QUOTE", "The transfer quote is invalid.", 422);
  }

  const expected = Buffer.from(sign(payloadPart));
  const received = Buffer.from(signaturePart);

  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    throw new TransferServiceError("INVALID_QUOTE", "The transfer quote is invalid.", 422);
  }

  const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8")) as TransferQuotePayload;

  if (new Date(payload.expiresAt).getTime() <= Date.now()) {
    throw new TransferServiceError("QUOTE_EXPIRED", "The transfer quote has expired.", 409);
  }

  return payload;
}

export async function createTransferQuote(input: {
  userId: string;
  sourceAccountId: string;
  recipientAccountId: string;
  amount: string;
  currency: string;
}): Promise<TransferQuote> {
  const [source, recipient] = await Promise.all([
    getOwnedSourceAccount(input.userId, input.sourceAccountId),
    getRecipientAccount(input.recipientAccountId),
  ]);

  assertTransferAccountEligible(source, "source");
  assertTransferAccountEligible(recipient, "recipient");
  assertDifferentAccounts(source.id, recipient.id);

  if (source.currency !== input.currency || recipient.currency !== input.currency) {
    throw new TransferServiceError(
      "CURRENCY_MISMATCH",
      "Both Novera accounts must use the same currency.",
      422,
    );
  }

  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new TransferServiceError("INVALID_AMOUNT", "Enter a valid transfer amount.", 422);
  }

  if (amount > Number(source.availableBalance)) {
    throw new TransferServiceError(
      "INSUFFICIENT_BALANCE",
      "The amount exceeds your available balance.",
      422,
    );
  }

  const fee = 0;
  const payload: TransferQuotePayload = {
    quoteId: randomUUID(),
    userId: input.userId,
    sourceAccountId: source.id,
    recipientAccountId: recipient.id,
    amount: amount.toFixed(2),
    fee: fee.toFixed(2),
    totalDebit: (amount + fee).toFixed(2),
    currency: input.currency,
    expiresAt: new Date(Date.now() + TRANSFER_QUOTE_TTL_SECONDS * 1000).toISOString(),
  };

  const payloadPart = encode(payload);
  const token = `${payloadPart}.${sign(payloadPart)}`;

  return {
    ...payload,
    token,
    transferType: "INSTANT",
    processingTime: "INSTANT",
    formattedAmount: formatMoney(payload.amount, payload.currency),
    formattedFee: formatMoney(payload.fee, payload.currency),
    formattedTotalDebit: formatMoney(payload.totalDebit, payload.currency),
  };
}

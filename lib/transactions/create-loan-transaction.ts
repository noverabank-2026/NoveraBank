import { randomBytes } from "node:crypto";

import {
  Prisma,
  TransactionDirection,
  TransactionStatus,
  TransactionType,
} from "@prisma/client";

export type CreateLoanTransactionInput = {
  transaction: Prisma.TransactionClient;
  userId: string;
  accountId: string;
  amount: string | number | Prisma.Decimal;
  currency: string;
  loanId: string;
  loanNumber: string;
  idempotencyKey: string;
  countryCode?: string | null;
};

export type CreatedLoanTransaction = {
  id: string;
  publicId: string;
  reference: string;
  status: TransactionStatus;
  amount: string;
  currency: string;
  completedAt: string | null;
};

function createReference(): string {
  return `LND-${Date.now()}-${randomBytes(4)
    .toString("hex")
    .toUpperCase()}`;
}

export async function createLoanTransaction({
  transaction,
  userId,
  accountId,
  amount,
  currency,
  loanId,
  loanNumber,
  idempotencyKey,
  countryCode,
}: CreateLoanTransactionInput): Promise<CreatedLoanTransaction> {
  const existing =
    await transaction.transaction.findUnique({
      where: {
        idempotencyKey,
      },
    });

  if (existing) {
    return {
      id: existing.id,
      publicId: existing.publicId,
      reference: existing.reference,
      status: existing.status,
      amount: existing.amount.toString(),
      currency: existing.currency,
      completedAt:
        existing.completedAt?.toISOString() ??
        null,
    };
  }

  const completedAt = new Date();

  const created =
    await transaction.transaction.create({
      data: {
        initiatedById: userId,
        toAccountId: accountId,
        reference: createReference(),
        idempotencyKey,
        type:
          TransactionType.LOAN_DISBURSEMENT,
        status:
          TransactionStatus.COMPLETED,
        direction:
          TransactionDirection.INCOMING,
        amount: new Prisma.Decimal(amount),
        currency,
        feeAmount: new Prisma.Decimal(0),
        settledAmount:
          new Prisma.Decimal(amount),
        settledCurrency: currency,
        description: `Loan disbursement ${loanNumber}`,
        countryCode:
          countryCode ?? null,
        authorizedAt: completedAt,
        completedAt,
        metadata: {
          loanId,
          loanNumber,
          source: "ADMIN_LOAN_FUNDING",
        },
      },
    });

  return {
    id: created.id,
    publicId: created.publicId,
    reference: created.reference,
    status: created.status,
    amount: created.amount.toString(),
    currency: created.currency,
    completedAt:
      created.completedAt?.toISOString() ??
      null,
  };
}

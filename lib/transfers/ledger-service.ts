import { Prisma } from "@prisma/client";
import type { PrismaClient } from "@prisma/client";

type TransactionClient = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;

export async function postInternalTransferLedger(
  tx: TransactionClient,
  input: {
    sourceLedgerAccountId: string;
    recipientLedgerAccountId: string;
    amount: Prisma.Decimal;
    currency: string;
    reference: string;
    idempotencyKey: string;
    description: string;
  },
) {
  return tx.journalEntry.create({
    data: {
      reference: `JE-${input.reference}`,
      idempotencyKey: `ledger:${input.idempotencyKey}`,
      status: "POSTED",
      description: input.description,
      effectiveAt: new Date(),
      postedAt: new Date(),
      postings: {
        create: [
          {
            ledgerAccountId: input.sourceLedgerAccountId,
            side: "DEBIT",
            amount: input.amount,
            currency: input.currency,
            description: input.description,
          },
          {
            ledgerAccountId: input.recipientLedgerAccountId,
            side: "CREDIT",
            amount: input.amount,
            currency: input.currency,
            description: input.description,
          },
        ],
      },
    },
  });
}

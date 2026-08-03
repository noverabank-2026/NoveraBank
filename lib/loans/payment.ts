import {
  LoanInstallmentStatus,
  Prisma,
  TransactionDirection,
  TransactionStatus,
  TransactionType,
} from "@prisma/client";

import {
  resolveInstallmentStatus,
} from "@/lib/loans/repayment";
import { prisma } from "@/lib/prisma";

export type RecordLoanPaymentInput = {
  userId: string;
  loanId: string;
  accountId: string;
  amount: number;
  idempotencyKey: string;
};

export async function recordLoanPayment({
  userId,
  loanId,
  accountId,
  amount,
  idempotencyKey,
}: RecordLoanPaymentInput) {
  if (amount <= 0) {
    throw new Error(
      "The payment amount must be greater than zero.",
    );
  }

  return prisma.$transaction(
    async (transaction) => {
      const loan =
        await transaction.loan.findFirst({
          where: {
            id: loanId,
            userId,
          },
          include: {
            installments: {
              where: {
                status: {
                  in: [
                    LoanInstallmentStatus.SCHEDULED,
                    LoanInstallmentStatus.DUE,
                    LoanInstallmentStatus.PARTIALLY_PAID,
                    LoanInstallmentStatus.LATE,
                  ],
                },
              },
              orderBy: {
                installmentNumber: "asc",
              },
              take: 1,
            },
          },
        });

      if (!loan) {
        throw new Error(
          "The loan was not found.",
        );
      }

      const account =
        await transaction.account.findFirst({
          where: {
            id: accountId,
            userId,
            status: "ACTIVE",
            currency: loan.currency,
          },
        });

      if (!account) {
        throw new Error(
          "The payment account was not found.",
        );
      }

      if (
        Number(
          account.availableBalance.toString(),
        ) < amount
      ) {
        throw new Error(
          "The account balance is insufficient.",
        );
      }

      const installment =
        loan.installments[0] ?? null;

      const reference =
        `LOANPAY-${Date.now()}`;

      const transactionRecord =
        await transaction.transaction.create({
          data: {
            initiatedById: userId,
            fromAccountId: accountId,
            reference,
            idempotencyKey,
            type:
              TransactionType.LOAN_REPAYMENT,
            status:
              TransactionStatus.COMPLETED,
            direction:
              TransactionDirection.OUTGOING,
            amount:
              new Prisma.Decimal(amount),
            currency: loan.currency,
            description: `Loan payment ${loan.loanNumber}`,
            completedAt: new Date(),
          },
        });

      const principalAmount = Math.min(
        amount,
        Number(
          loan.outstandingPrincipal.toString(),
        ),
      );

      const payment =
        await transaction.loanPayment.create({
          data: {
            loanId: loan.id,
            installmentId:
              installment?.id ?? null,
            transactionId:
              transactionRecord.id,
            amount:
              new Prisma.Decimal(amount),
            currency: loan.currency,
            principalAmount:
              new Prisma.Decimal(
                principalAmount,
              ),
            interestAmount:
              new Prisma.Decimal(0),
            feeAmount:
              new Prisma.Decimal(0),
          },
        });

      await transaction.account.update({
        where: {
          id: account.id,
        },
        data: {
          availableBalance: {
            decrement:
              new Prisma.Decimal(amount),
          },
          currentBalance: {
            decrement:
              new Prisma.Decimal(amount),
          },
        },
      });

      const nextOutstanding = Math.max(
        0,
        Number(
          loan.outstandingPrincipal.toString(),
        ) - principalAmount,
      );

      await transaction.loan.update({
        where: {
          id: loan.id,
        },
        data: {
          outstandingPrincipal:
            new Prisma.Decimal(
              nextOutstanding,
            ),
          ...(nextOutstanding === 0
            ? {
                status: "PAID_OFF",
                closedAt: new Date(),
              }
            : {}),
        },
      });

      if (installment) {
        const nextPaid =
          Number(
            installment.amountPaid.toString(),
          ) + amount;

        await transaction.loanInstallment.update({
          where: {
            id: installment.id,
          },
          data: {
            amountPaid:
              new Prisma.Decimal(nextPaid),
            status:
              resolveInstallmentStatus({
                totalDue:
                  Number(
                    installment.totalDue.toString(),
                  ),
                amountPaid: nextPaid,
                dueDate: installment.dueDate,
              }),
            paidAt:
              nextPaid >=
              Number(
                installment.totalDue.toString(),
              )
                ? new Date()
                : null,
          },
        });
      }

      return payment;
    },
  );
}

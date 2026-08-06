import {
  AccountStatus,
  Prisma,
} from "@prisma/client";

import {
  createLoanTransaction,
  type CreatedLoanTransaction,
} from "@/lib/transactions/create-loan-transaction";

export type CreditLoanAccountInput = {
  transaction: Prisma.TransactionClient;
  userId: string;
  accountId: string;
  amount: string | number | Prisma.Decimal;
  currency: string;
  loanId: string;
  loanNumber: string;
  idempotencyKey: string;
};

export type CreditLoanAccountResult = {
  accountId: string;
  availableBalance: string;
  currentBalance: string;
  bankingTransaction: CreatedLoanTransaction;
};

export async function creditLoanAccount({
  transaction,
  userId,
  accountId,
  amount,
  currency,
  loanId,
  loanNumber,
  idempotencyKey,
}: CreditLoanAccountInput): Promise<CreditLoanAccountResult> {
  const decimalAmount =
    new Prisma.Decimal(amount);

  if (decimalAmount.lte(0)) {
    throw new Error(
      "The loan credit amount must be greater than zero.",
    );
  }

  const account =
    await transaction.account.findFirst({
      where: {
        id: accountId,
        userId,
        status:
          AccountStatus.ACTIVE,
      },
      select: {
        id: true,
        currency: true,
        countryCode: true,
      },
    });

  if (!account) {
    throw new Error(
      "The destination account was not found or is not active.",
    );
  }

  if (account.currency !== currency) {
    throw new Error(
      "The destination account currency does not match the loan currency.",
    );
  }

  const bankingTransaction =
    await createLoanTransaction({
      transaction,
      userId,
      accountId,
      amount: decimalAmount,
      currency,
      loanId,
      loanNumber,
      idempotencyKey,
      countryCode:
        account.countryCode,
    });

  const updatedAccount =
    await transaction.account.update({
      where: {
        id: accountId,
      },
      data: {
        availableBalance: {
          increment: decimalAmount,
        },
        currentBalance: {
          increment: decimalAmount,
        },
      },
      select: {
        id: true,
        availableBalance: true,
        currentBalance: true,
      },
    });

  return {
    accountId:
      updatedAccount.id,
    availableBalance:
      updatedAccount.availableBalance.toString(),
    currentBalance:
      updatedAccount.currentBalance.toString(),
    bankingTransaction,
  };
}

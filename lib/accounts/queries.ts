import {
  TransactionStatus,
  type Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const accountsPageAccountSelect = {
  id: true,
  publicId: true,
  accountNumber: true,
  iban: true,
  normalizedIban: true,
  bankCode: true,
  bic: true,
  type: true,
  status: true,
  currency: true,
  displayName: true,
  availableBalance: true,
  currentBalance: true,
  reservedBalance: true,
  countryCode: true,
  openedAt: true,
  frozenAt: true,
  freezeReason: true,
  createdAt: true,
} satisfies Prisma.AccountSelect;

export type AccountsPageAccountRecord =
  Prisma.AccountGetPayload<{
    select: typeof accountsPageAccountSelect;
  }>;

export const accountsPageTransactionSelect = {
  id: true,
  publicId: true,
  reference: true,
  description: true,
  merchantName: true,
  type: true,
  status: true,
  direction: true,
  amount: true,
  currency: true,
  createdAt: true,
  fromAccountId: true,
  toAccountId: true,
  fromAccount: {
    select: {
      id: true,
      publicId: true,
      displayName: true,
      type: true,
    },
  },
  toAccount: {
    select: {
      id: true,
      publicId: true,
      displayName: true,
      type: true,
    },
  },
} satisfies Prisma.TransactionSelect;

export type AccountsPageTransactionRecord =
  Prisma.TransactionGetPayload<{
    select: typeof accountsPageTransactionSelect;
  }>;

export async function getCustomerAccounts({
  userId,
  currency,
  limit,
}: {
  userId: string;
  currency: string;
  limit: number;
}): Promise<AccountsPageAccountRecord[]> {
  return prisma.account.findMany({
    where: {
      userId,
      currency,
      status: {
        not: "CLOSED",
      },
    },
    orderBy: [
      {
        type: "asc",
      },
      {
        createdAt: "asc",
      },
    ],
    take: limit,
    select: accountsPageAccountSelect,
  });
}

export async function getCustomerAccountByPublicId({
  userId,
  accountId,
}: {
  userId: string;
  accountId: string;
}): Promise<AccountsPageAccountRecord | null> {
  return prisma.account.findFirst({
    where: {
      userId,
      OR: [
        {
          id: accountId,
        },
        {
          publicId: accountId,
        },
      ],
    },
    select: accountsPageAccountSelect,
  });
}

export async function getAccountsRecentTransactions({
  userId,
  currency,
  limit,
}: {
  userId: string;
  currency: string;
  limit: number;
}): Promise<AccountsPageTransactionRecord[]> {
  return prisma.transaction.findMany({
    where: {
      currency,
      status: {
        in: [
          TransactionStatus.COMPLETED,
          TransactionStatus.AUTHORIZED,
          TransactionStatus.PROCESSING,
          TransactionStatus.PENDING,
        ],
      },
      OR: [
        {
          fromAccount: {
            is: {
              userId,
            },
          },
        },
        {
          toAccount: {
            is: {
              userId,
            },
          },
        },
      ],
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
    select: accountsPageTransactionSelect,
  });
}

export async function getCompletedTransactionsForPeriod({
  userId,
  currency,
  start,
  end,
}: {
  userId: string;
  currency: string;
  start: Date;
  end: Date;
}): Promise<AccountsPageTransactionRecord[]> {
  return prisma.transaction.findMany({
    where: {
      currency,
      status: TransactionStatus.COMPLETED,
      createdAt: {
        gte: start,
        lt: end,
      },
      OR: [
        {
          fromAccount: {
            is: {
              userId,
            },
          },
        },
        {
          toAccount: {
            is: {
              userId,
            },
          },
        },
      ],
    },
    orderBy: {
      createdAt: "desc",
    },
    select: accountsPageTransactionSelect,
  });
}

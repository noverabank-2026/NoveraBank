import type { Prisma } from "@prisma/client";

import {
  DASHBOARD_ACCOUNT_LIMIT,
  DASHBOARD_CARD_LIMIT,
  DASHBOARD_RECENT_TRANSACTION_LIMIT,
} from "@/lib/dashboard/constants";
import { prisma } from "@/lib/prisma";

export const dashboardUserSelect = {
  id: true,
  publicId: true,
  firstName: true,
  middleName: true,
  lastName: true,
  email: true,
  status: true,
  profile: {
    select: {
      avatarPath: true,
    },
  },
  kycCase: {
    select: {
      status: true,
    },
  },
} satisfies Prisma.UserSelect;

export const dashboardAccountSelect = {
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
  createdAt: true,
} satisfies Prisma.AccountSelect;

export const dashboardTransactionSelect = {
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
} satisfies Prisma.TransactionSelect;

export const dashboardCardSelect = {
  id: true,
  publicId: true,
  type: true,
  network: true,
  status: true,
  last4: true,
  cardholderName: true,
  expiryMonth: true,
  expiryYear: true,
  frozenAt: true,
} satisfies Prisma.CardSelect;

export type DashboardUserRecord = Prisma.UserGetPayload<{
  select: typeof dashboardUserSelect;
}>;

export type DashboardAccountRecord =
  Prisma.AccountGetPayload<{
    select: typeof dashboardAccountSelect;
  }>;

export type DashboardTransactionRecord =
  Prisma.TransactionGetPayload<{
    select: typeof dashboardTransactionSelect;
  }>;

export type DashboardCardRecord = Prisma.CardGetPayload<{
  select: typeof dashboardCardSelect;
}>;

export async function getDashboardUser(
  userId: string,
): Promise<DashboardUserRecord | null> {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: dashboardUserSelect,
  });
}

export async function getDashboardPrimaryAccount(
  userId: string,
): Promise<DashboardAccountRecord | null> {
  return prisma.account.findFirst({
    where: {
      userId,
      type: "CURRENT",
      ownershipType: "INDIVIDUAL",
      status: {
        not: "CLOSED",
      },
    },
    orderBy: {
      createdAt: "asc",
    },
    select: dashboardAccountSelect,
  });
}

export async function getDashboardAccounts(
  userId: string,
  limit = DASHBOARD_ACCOUNT_LIMIT,
): Promise<DashboardAccountRecord[]> {
  return prisma.account.findMany({
    where: {
      userId,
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
    select: dashboardAccountSelect,
  });
}

export async function getDashboardRecentTransactions(
  userId: string,
  limit = DASHBOARD_RECENT_TRANSACTION_LIMIT,
): Promise<DashboardTransactionRecord[]> {
  return prisma.transaction.findMany({
    where: {
      OR: [
        {
          initiatedById: userId,
        },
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
    select: dashboardTransactionSelect,
  });
}

export async function getDashboardCards(
  userId: string,
  limit = DASHBOARD_CARD_LIMIT,
): Promise<DashboardCardRecord[]> {
  return prisma.card.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
    select: dashboardCardSelect,
  });
}

export async function getDashboardUnreadNotifications(
  userId: string,
): Promise<number> {
  return prisma.notification.count({
    where: {
      userId,
      readAt: null,
      status: {
        not: "CANCELLED",
      },
    },
  });
}

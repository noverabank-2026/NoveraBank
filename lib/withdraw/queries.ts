import {
  AccountStatus,
  LimitPeriod,
  Prisma,
  WithdrawalStatus,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const withdrawAccountSelect = {
  id: true,
  publicId: true,
  userId: true,
  accountNumber: true,
  iban: true,
  displayName: true,
  currency: true,
  countryCode: true,
  status: true,
  availableBalance: true,
  currentBalance: true,
  reservedBalance: true,
} satisfies Prisma.AccountSelect;

export const withdrawalHistorySelect = {
  id: true,
  publicId: true,
  reference: true,
  amount: true,
  currency: true,
  fee: true,
  processingTime: true,
  status: true,
  complianceStatus: true,
  failureReason: true,
  createdAt: true,
  completedAt: true,
  cancelledAt: true,
  failedAt: true,
  account: {
    select: {
      displayName: true,
      iban: true,
    },
  },
  method: {
    select: {
      name: true,
      type: true,
    },
  },
} satisfies Prisma.WithdrawalSelect;

export async function getWithdrawAccount(
  userId: string,
  accountId: string,
) {
  return prisma.account.findFirst({
    where: {
      id: accountId,
      userId,
      status: AccountStatus.ACTIVE,
    },
    select: withdrawAccountSelect,
  });
}

export async function getWithdrawalMethodById(
  methodId: string,
) {
  return prisma.withdrawalMethod.findUnique({
    where: { id: methodId },
  });
}

export async function getWithdrawalQuoteByToken(
  quoteToken: string,
) {
  return prisma.withdrawalQuote.findUnique({
    where: { quoteToken },
    include: {
      method: true,
      withdrawal: true,
    },
  });
}

export async function getWithdrawalHistory({
  userId,
  cursor,
  limit,
}: {
  userId: string;
  cursor?: string;
  limit: number;
}) {
  return prisma.withdrawal.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor
      ? {
          cursor: { id: cursor },
          skip: 1,
        }
      : {}),
    select: withdrawalHistorySelect,
  });
}

export async function getWithdrawalUsage({
  userId,
  accountId,
  currency,
  start,
  end,
}: {
  userId: string;
  accountId: string;
  currency: string;
  start: Date;
  end: Date;
}): Promise<number> {
  const result = await prisma.withdrawal.aggregate({
    where: {
      userId,
      accountId,
      currency,
      createdAt: {
        gte: start,
        lt: end,
      },
      status: {
        in: [
          WithdrawalStatus.PENDING,
          WithdrawalStatus.PROCESSING,
          WithdrawalStatus.COMPLETED,
        ],
      },
    },
    _sum: {
      amount: true,
      fee: true,
    },
  });

  return (
    Number(result._sum.amount ?? 0) +
    Number(result._sum.fee ?? 0)
  );
}

export async function getActiveWithdrawalLimits({
  userId,
  accountId,
  countryCode,
  currency,
}: {
  userId: string;
  accountId: string;
  countryCode: string;
  currency: string;
}) {
  const now = new Date();

  return prisma.withdrawalLimit.findMany({
    where: {
      currency,
      isActive: true,
      validFrom: { lte: now },
      AND: [
        {
          OR: [{ validUntil: null }, { validUntil: { gt: now } }],
        },
        {
          OR: [
            { userId },
            { accountId },
            {
              userId: null,
              accountId: null,
              countryCode,
            },
            {
              userId: null,
              accountId: null,
              countryCode: null,
            },
          ],
        },
      ],
    },
    orderBy: [{ userId: "desc" }, { accountId: "desc" }],
  });
}

export function limitPeriodPriority(period: LimitPeriod): number {
  switch (period) {
    case LimitPeriod.PER_TRANSACTION:
      return 1;
    case LimitPeriod.DAILY:
      return 2;
    case LimitPeriod.MONTHLY:
      return 3;
    default:
      return 99;
  }
}

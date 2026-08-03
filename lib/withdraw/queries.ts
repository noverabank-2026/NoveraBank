import {
  AccountStatus,
  Prisma,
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

export const withdrawalMethodSelect = {
  id: true,
  publicId: true,
  code: true,
  name: true,
  provider: true,
  providerId: true,
  type: true,
  enabled: true,
  country: true,
  currency: true,
  processingTimeMinutes: true,
  processingTimeDescription: true,
  minimumAmount: true,
  maximumAmount: true,
  fixedFee: true,
  percentageFee: true,
  supportsInstantWithdrawal: true,
  supportsRecurringWithdrawal: true,
  priority: true,
  metadata: true,
} satisfies Prisma.WithdrawalMethodSelect;

export const withdrawalLimitSelect = {
  id: true,
  userId: true,
  accountId: true,
  countryCode: true,
  riskLevel: true,
  period: true,
  amount: true,
  currency: true,
  isActive: true,
  validFrom: true,
  validUntil: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.WithdrawalLimitSelect;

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
  return prisma.withdrawalMethod.findFirst({
    where: {
      id: methodId,
      enabled: true,
    },
    select: withdrawalMethodSelect,
  });
}

export async function getWithdrawalQuoteByToken(
  quoteToken: string,
) {
  return prisma.withdrawalQuote.findUnique({
    where: {
      quoteToken,
    },
    include: {
      method: {
        select: withdrawalMethodSelect,
      },
    },
  });
}

type GetActiveWithdrawalLimitsInput = {
  userId: string;
  accountId: string;
  countryCode: string;
  currency: string;
};

type WithdrawalLimitRecord = Prisma.WithdrawalLimitGetPayload<{
  select: typeof withdrawalLimitSelect;
}>;

function getWithdrawalLimitSpecificity(
  rule: WithdrawalLimitRecord,
): number {
  let score = 0;

  if (rule.accountId) {
    score += 8;
  }

  if (rule.userId) {
    score += 4;
  }

  if (rule.countryCode) {
    score += 2;
  }

  if (rule.riskLevel) {
    score += 1;
  }

  return score;
}

/**
 * Returns one applicable rule per limit period.
 *
 * Priority:
 * 1. Account-specific rule
 * 2. User-specific rule
 * 3. Country-specific rule
 * 4. Global rule
 */
export async function getActiveWithdrawalLimits({
  userId,
  accountId,
  countryCode,
  currency,
}: GetActiveWithdrawalLimitsInput): Promise<
  WithdrawalLimitRecord[]
> {
  const normalizedCountryCode =
    countryCode.trim().toUpperCase();

  const normalizedCurrency =
    currency.trim().toUpperCase();

  const now = new Date();

  const candidates =
    await prisma.withdrawalLimit.findMany({
      where: {
        isActive: true,
        currency: normalizedCurrency,
        validFrom: {
          lte: now,
        },

        AND: [
          {
            OR: [
              {
                validUntil: null,
              },
              {
                validUntil: {
                  gt: now,
                },
              },
            ],
          },

          {
            OR: [
              {
                userId: null,
              },
              {
                userId,
              },
            ],
          },

          {
            OR: [
              {
                accountId: null,
              },
              {
                accountId,
              },
            ],
          },

          {
            OR: [
              {
                countryCode: null,
              },
              {
                countryCode:
                  normalizedCountryCode,
              },
            ],
          },

          /*
           * The current limit service does not yet provide
           * a customer risk level. Therefore, only rules
           * without a risk-level restriction are selected.
           */
          {
            riskLevel: null,
          },
        ],
      },

      select: withdrawalLimitSelect,

      orderBy: [
        {
          updatedAt: "desc",
        },
        {
          createdAt: "desc",
        },
      ],
    });

  const orderedCandidates = [
    ...candidates,
  ].sort((firstRule, secondRule) => {
    const specificityDifference =
      getWithdrawalLimitSpecificity(
        secondRule,
      ) -
      getWithdrawalLimitSpecificity(
        firstRule,
      );

    if (specificityDifference !== 0) {
      return specificityDifference;
    }

    return (
      secondRule.updatedAt.getTime() -
      firstRule.updatedAt.getTime()
    );
  });

  const selectedByPeriod =
    new Map<
      WithdrawalLimitRecord["period"],
      WithdrawalLimitRecord
    >();

  for (const rule of orderedCandidates) {
    if (
      !selectedByPeriod.has(
        rule.period,
      )
    ) {
      selectedByPeriod.set(
        rule.period,
        rule,
      );
    }
  }

  return Array.from(
    selectedByPeriod.values(),
  );
}

type GetWithdrawalUsageInput = {
  userId: string;
  accountId: string;
  currency: string;
  start: Date;
  end: Date;
};

/**
 * Statuses that reserve or consume the customer's limit.
 *
 * DRAFT, FAILED and CANCELLED withdrawals are deliberately
 * excluded from usage.
 */
const COUNTED_WITHDRAWAL_STATUSES =
  new Set<string>([
    "PENDING",
    "PROCESSING",
    "COMPLETED",
  ]);

export async function getWithdrawalUsage({
  userId,
  accountId,
  currency,
  start,
  end,
}: GetWithdrawalUsageInput): Promise<number> {
  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start >= end
  ) {
    throw new Error(
      "The withdrawal usage date range is invalid.",
    );
  }

  const normalizedCurrency =
    currency.trim().toUpperCase();

  const withdrawals =
    await prisma.withdrawal.findMany({
      where: {
        userId,
        accountId,
        currency: normalizedCurrency,
        createdAt: {
          gte: start,
          lt: end,
        },
      },

      select: {
        amount: true,
        fee: true,
        status: true,
      },
    });

  return withdrawals.reduce(
    (total, withdrawal) => {
      if (
        !COUNTED_WITHDRAWAL_STATUSES.has(
          String(withdrawal.status),
        )
      ) {
        return total;
      }

      const amount =
        Number(
          withdrawal.amount,
        ) || 0;

      const fee =
        Number(
          withdrawal.fee,
        ) || 0;

      return total + amount + fee;
    },
    0,
  );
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
    where: {
      userId,
    },

    orderBy: {
      createdAt: "desc",
    },

    take: limit + 1,

    ...(cursor
      ? {
          cursor: {
            id: cursor,
          },
          skip: 1,
        }
      : {}),

    include: {
      method: {
        select: {
          name: true,
          type: true,
        },
      },

      account: {
        select: {
          displayName: true,
          iban: true,
        },
      },
    },
  });
}
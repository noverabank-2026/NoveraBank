import { LimitPeriod } from "@prisma/client";

import {
  WITHDRAW_DEFAULT_DAILY_LIMIT,
  WITHDRAW_DEFAULT_MONTHLY_LIMIT,
  WITHDRAW_MAXIMUM_AMOUNT,
} from "@/lib/withdraw/constants";
import {
  normalizeMoney,
} from "@/lib/withdraw/formatters";
import {
  getActiveWithdrawalLimits,
  getWithdrawalUsage,
} from "@/lib/withdraw/queries";
import type {
  WithdrawLimitSnapshot,
} from "@/lib/withdraw/types";

type WithdrawalLimitSnapshotInput = {
  userId: string;
  accountId: string;
  countryCode: string;
  currency: string;
};

type AssertWithdrawalWithinLimitsInput = {
  amount: string;
  fee: string;
  limits: WithdrawLimitSnapshot;
};

function normalizeCurrency(
  currency: string,
): string {
  const normalized = currency
    .trim()
    .toUpperCase();

  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new Error(
      "The withdrawal currency must contain exactly three letters.",
    );
  }

  return normalized;
}

function toSafeMoneyNumber(
  value: unknown,
  fallback = 0,
): number {
  const parsed = Number(value);

  if (
    !Number.isFinite(parsed) ||
    parsed < 0
  ) {
    return fallback;
  }

  return parsed;
}

function startOfDay(
  date = new Date(),
): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    0,
    0,
    0,
    0,
  );
}

function startOfNextDay(
  date = new Date(),
): Date {
  const nextDay = startOfDay(date);

  nextDay.setDate(
    nextDay.getDate() + 1,
  );

  return nextDay;
}

function startOfMonth(
  date = new Date(),
): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    1,
    0,
    0,
    0,
    0,
  );
}

function startOfNextMonth(
  date = new Date(),
): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    1,
    0,
    0,
    0,
    0,
  );
}

export async function getWithdrawalLimitSnapshot({
  userId,
  accountId,
  countryCode,
  currency,
}: WithdrawalLimitSnapshotInput): Promise<WithdrawLimitSnapshot> {
  const normalizedCurrency =
    normalizeCurrency(currency);

  const normalizedCountryCode =
    countryCode
      .trim()
      .toUpperCase();

  if (
    !/^[A-Z]{2}$/.test(
      normalizedCountryCode,
    )
  ) {
    throw new Error(
      "The country code must contain exactly two letters.",
    );
  }

  const rules =
    await getActiveWithdrawalLimits({
      userId,
      accountId,
      countryCode:
        normalizedCountryCode,
      currency:
        normalizedCurrency,
    });

  function getRuleAmount(
    period: LimitPeriod,
    fallback: number,
  ): number {
    const matchingRule =
      rules.find(
        (rule) =>
          rule.period === period,
      );

    return toSafeMoneyNumber(
      matchingRule?.amount,
      fallback,
    );
  }

  const perTransaction =
    getRuleAmount(
      LimitPeriod.PER_TRANSACTION,
      WITHDRAW_MAXIMUM_AMOUNT,
    );

  const daily =
    getRuleAmount(
      LimitPeriod.DAILY,
      WITHDRAW_DEFAULT_DAILY_LIMIT,
    );

  const monthly =
    getRuleAmount(
      LimitPeriod.MONTHLY,
      WITHDRAW_DEFAULT_MONTHLY_LIMIT,
    );

  const now = new Date();

  const [
    rawDailyUsed,
    rawMonthlyUsed,
  ] = await Promise.all([
    getWithdrawalUsage({
      userId,
      accountId,
      currency:
        normalizedCurrency,
      start:
        startOfDay(now),
      end:
        startOfNextDay(now),
    }),

    getWithdrawalUsage({
      userId,
      accountId,
      currency:
        normalizedCurrency,
      start:
        startOfMonth(now),
      end:
        startOfNextMonth(now),
    }),
  ]);

  const dailyUsed =
    toSafeMoneyNumber(
      rawDailyUsed,
    );

  const monthlyUsed =
    toSafeMoneyNumber(
      rawMonthlyUsed,
    );

  return {
    perTransaction:
      normalizeMoney(
        perTransaction,
      ),

    daily:
      normalizeMoney(daily),

    monthly:
      normalizeMoney(monthly),

    dailyUsed:
      normalizeMoney(
        dailyUsed,
      ),

    monthlyUsed:
      normalizeMoney(
        monthlyUsed,
      ),

    dailyRemaining:
      normalizeMoney(
        Math.max(
          0,
          daily - dailyUsed,
        ),
      ),

    monthlyRemaining:
      normalizeMoney(
        Math.max(
          0,
          monthly - monthlyUsed,
        ),
      ),

    currency:
      normalizedCurrency,
  };
}

export function assertWithdrawalWithinLimits({
  amount,
  fee,
  limits,
}: AssertWithdrawalWithinLimitsInput): void {
  const normalizedAmount =
    toSafeMoneyNumber(
      amount,
      Number.NaN,
    );

  const normalizedFee =
    toSafeMoneyNumber(
      fee,
      Number.NaN,
    );

  if (
    !Number.isFinite(
      normalizedAmount,
    ) ||
    normalizedAmount <= 0
  ) {
    throw new Error(
      "The withdrawal amount is invalid.",
    );
  }

  if (
    !Number.isFinite(
      normalizedFee,
    ) ||
    normalizedFee < 0
  ) {
    throw new Error(
      "The withdrawal fee is invalid.",
    );
  }

  const totalDeduction =
    normalizedAmount +
    normalizedFee;

  const perTransactionLimit =
    toSafeMoneyNumber(
      limits.perTransaction,
    );

  const dailyRemaining =
    toSafeMoneyNumber(
      limits.dailyRemaining,
    );

  const monthlyRemaining =
    toSafeMoneyNumber(
      limits.monthlyRemaining,
    );

  if (
    totalDeduction >
    perTransactionLimit
  ) {
    throw new Error(
      "The withdrawal exceeds the per-transaction limit.",
    );
  }

  if (
    totalDeduction >
    dailyRemaining
  ) {
    throw new Error(
      "The withdrawal exceeds the remaining daily limit.",
    );
  }

  if (
    totalDeduction >
    monthlyRemaining
  ) {
    throw new Error(
      "The withdrawal exceeds the remaining monthly limit.",
    );
  }
}
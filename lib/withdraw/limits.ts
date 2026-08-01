import { LimitPeriod } from "@prisma/client";

import {
  WITHDRAW_DEFAULT_DAILY_LIMIT,
  WITHDRAW_DEFAULT_MONTHLY_LIMIT,
  WITHDRAW_MAXIMUM_AMOUNT,
} from "@/lib/withdraw/constants";
import {
  getActiveWithdrawalLimits,
  getWithdrawalUsage,
} from "@/lib/withdraw/queries";
import type {
  WithdrawLimitSnapshot,
} from "@/lib/withdraw/types";
import { normalizeMoney } from "@/lib/withdraw/formatters";

function startOfDay(date = new Date()): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
}

function startOfNextDay(date = new Date()): Date {
  const next = startOfDay(date);
  next.setDate(next.getDate() + 1);
  return next;
}

function startOfMonth(date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfNextMonth(date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 1);
}

export async function getWithdrawalLimitSnapshot({
  userId,
  accountId,
  countryCode,
  currency,
}: {
  userId: string;
  accountId: string;
  countryCode: string;
  currency: string;
}): Promise<WithdrawLimitSnapshot> {
  const rules = await getActiveWithdrawalLimits({
    userId,
    accountId,
    countryCode,
    currency,
  });

  const getRule = (period: LimitPeriod, fallback: number) => {
    const rule = rules.find((item) => item.period === period);
    return Number(rule?.amount ?? fallback);
  };

  const perTransaction = getRule(
    LimitPeriod.PER_TRANSACTION,
    WITHDRAW_MAXIMUM_AMOUNT,
  );
  const daily = getRule(
    LimitPeriod.DAILY,
    WITHDRAW_DEFAULT_DAILY_LIMIT,
  );
  const monthly = getRule(
    LimitPeriod.MONTHLY,
    WITHDRAW_DEFAULT_MONTHLY_LIMIT,
  );

  const [dailyUsed, monthlyUsed] = await Promise.all([
    getWithdrawalUsage({
      userId,
      accountId,
      currency,
      start: startOfDay(),
      end: startOfNextDay(),
    }),
    getWithdrawalUsage({
      userId,
      accountId,
      currency,
      start: startOfMonth(),
      end: startOfNextMonth(),
    }),
  ]);

  return {
    perTransaction: normalizeMoney(perTransaction),
    daily: normalizeMoney(daily),
    monthly: normalizeMoney(monthly),
    dailyUsed: normalizeMoney(dailyUsed),
    monthlyUsed: normalizeMoney(monthlyUsed),
    dailyRemaining: normalizeMoney(
      Math.max(0, daily - dailyUsed),
    ),
    monthlyRemaining: normalizeMoney(
      Math.max(0, monthly - monthlyUsed),
    ),
    currency,
  };
}

export function assertWithdrawalWithinLimits({
  amount,
  fee,
  limits,
}: {
  amount: string;
  fee: string;
  limits: WithdrawLimitSnapshot;
}): void {
  const total = Number(amount) + Number(fee);

  if (total > Number(limits.perTransaction)) {
    throw new Error(
      "The withdrawal exceeds the per-transaction limit.",
    );
  }

  if (total > Number(limits.dailyRemaining)) {
    throw new Error(
      "The withdrawal exceeds the remaining daily limit.",
    );
  }

  if (total > Number(limits.monthlyRemaining)) {
    throw new Error(
      "The withdrawal exceeds the remaining monthly limit.",
    );
  }
}

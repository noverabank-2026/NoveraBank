import type {
  WithdrawalStatus,
} from "@prisma/client";

import {
  maskWithdrawIban,
  normalizeMoney,
} from "@/lib/withdraw/formatters";

export type WithdrawalReceipt = {
  reference: string;
  status: WithdrawalStatus;
  method: string;
  accountName: string;
  maskedIban: string | null;
  amount: string;
  fee: string;
  totalDeduction: string;
  currency: string;
  createdAt: string;
  completedAt: string | null;
};

type MoneyLike = {
  toString(): string;
};

export type WithdrawalReceiptSource = {
  reference: string;
  status: WithdrawalStatus;
  amount: MoneyLike;
  fee: MoneyLike;
  currency: string;
  createdAt: Date;
  completedAt: Date | null;

  method: {
    name: string;
  };

  account: {
    displayName: string | null;
    iban: string | null;
  };
};

function toSafeMoneyNumber(
  value: MoneyLike,
  fieldName: string,
): number {
  const parsedValue = Number(
    value.toString(),
  );

  if (
    !Number.isFinite(parsedValue) ||
    parsedValue < 0
  ) {
    throw new Error(
      `The withdrawal ${fieldName} is invalid.`,
    );
  }

  return parsedValue;
}

function normalizeCurrency(
  currency: string,
): string {
  const normalizedCurrency =
    currency
      .trim()
      .toUpperCase();

  if (
    !/^[A-Z]{3}$/.test(
      normalizedCurrency,
    )
  ) {
    throw new Error(
      "The withdrawal currency is invalid.",
    );
  }

  return normalizedCurrency;
}

function normalizeAccountName(
  displayName: string | null,
): string {
  const normalizedName =
    displayName?.trim();

  return (
    normalizedName ||
    "Novera Primary Account"
  );
}

function normalizeMethodName(
  methodName: string,
): string {
  const normalizedName =
    methodName.trim();

  return (
    normalizedName ||
    "Withdrawal"
  );
}

function toIsoDate(
  value: Date,
  fieldName: string,
): string {
  if (
    Number.isNaN(
      value.getTime(),
    )
  ) {
    throw new Error(
      `The withdrawal ${fieldName} date is invalid.`,
    );
  }

  return value.toISOString();
}

function toOptionalIsoDate(
  value: Date | null,
  fieldName: string,
): string | null {
  if (!value) {
    return null;
  }

  return toIsoDate(
    value,
    fieldName,
  );
}

export function buildWithdrawalReceipt(
  withdrawal: WithdrawalReceiptSource,
): WithdrawalReceipt {
  const reference =
    withdrawal.reference.trim();

  if (!reference) {
    throw new Error(
      "The withdrawal reference is required.",
    );
  }

  const amount =
    toSafeMoneyNumber(
      withdrawal.amount,
      "amount",
    );

  const fee =
    toSafeMoneyNumber(
      withdrawal.fee,
      "fee",
    );

  const totalDeduction =
    amount + fee;

  return {
    reference,

    status:
      withdrawal.status,

    method:
      normalizeMethodName(
        withdrawal.method.name,
      ),

    accountName:
      normalizeAccountName(
        withdrawal.account
          .displayName,
      ),

    maskedIban:
      maskWithdrawIban(
        withdrawal.account.iban,
      ),

    amount:
      normalizeMoney(amount),

    fee:
      normalizeMoney(fee),

    totalDeduction:
      normalizeMoney(
        totalDeduction,
      ),

    currency:
      normalizeCurrency(
        withdrawal.currency,
      ),

    createdAt:
      toIsoDate(
        withdrawal.createdAt,
        "creation",
      ),

    completedAt:
      toOptionalIsoDate(
        withdrawal.completedAt,
        "completion",
      ),
  };
}
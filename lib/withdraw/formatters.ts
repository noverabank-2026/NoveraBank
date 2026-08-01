import type {
  WithdrawalMethodType,
  WithdrawalStatus,
} from "@prisma/client";

import {
  WITHDRAWAL_METHOD_LABELS,
} from "@/lib/withdraw/constants";

export function formatWithdrawCurrency(
  value: string | number,
  currency: string,
  locale = "en-US",
): string {
  const number = Number(value);

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(number) ? number : 0);
}

export function formatWithdrawIban(
  iban: string | null | undefined,
): string | null {
  if (!iban) {
    return null;
  }

  const normalized = iban.replace(/\s+/g, "").toUpperCase();
  return normalized.match(/.{1,4}/g)?.join(" ") ?? normalized;
}

export function maskWithdrawIban(
  iban: string | null | undefined,
): string | null {
  if (!iban) {
    return null;
  }

  const normalized = iban.replace(/\s+/g, "").toUpperCase();
  return `•••• •••• •••• ${normalized.slice(-4)}`;
}

export function formatWithdrawalMethodLabel(
  type: WithdrawalMethodType,
): string {
  return WITHDRAWAL_METHOD_LABELS[type];
}

export function formatWithdrawalStatus(
  status: WithdrawalStatus,
): string {
  return status
    .toLowerCase()
    .split("_")
    .map(
      (part) =>
        `${part.charAt(0).toUpperCase()}${part.slice(1)}`,
    )
    .join(" ");
}

export function formatWithdrawalDate(
  value: Date | string,
  locale = "en-US",
): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function normalizeMoney(value: string | number): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "0.00";
  }

  return amount.toFixed(2);
}

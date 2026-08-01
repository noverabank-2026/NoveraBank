import type {
  AccountType,
  TransactionDirection,
  TransactionType,
} from "@prisma/client";

import type {
  AccountKind,
} from "@/lib/accounts/types";

export function formatAccountsCurrency(
  value: string | number,
  currency: string,
  locale = "en-US",
): string {
  const amount =
    typeof value === "number" ? value : Number(value);

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatAccountsIban(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const normalized = value
    .replace(/\s+/g, "")
    .toUpperCase();

  return normalized.match(/.{1,4}/g)?.join(" ") ?? normalized;
}

export function maskAccountIban(
  value: string | null | undefined,
): string | null {
  const formatted = formatAccountsIban(value);

  if (!formatted) {
    return null;
  }

  const compact = formatted.replace(/\s+/g, "");

  if (compact.length <= 8) {
    return formatted;
  }

  return `${compact.slice(0, 4)} •••• •••• ${compact.slice(-4)}`;
}

export function maskAccountNumber(
  value: string,
): string {
  const compact = value.replace(/\s+/g, "");
  return `•••• ${compact.slice(-4).padStart(4, "0")}`;
}

export function getAccountKind({
  type,
  displayName,
  isPrimary,
}: {
  type: AccountType;
  displayName: string | null;
  isPrimary: boolean;
}): AccountKind {
  if (isPrimary) {
    return "PRIMARY";
  }

  if (type === "SAVINGS") {
    return "SAVINGS";
  }

  if (type === "BUSINESS") {
    return "BUSINESS";
  }

  if (displayName?.toLowerCase().includes("salary")) {
    return "SALARY";
  }

  return "OTHER";
}

export function getAccountDisplayName({
  type,
  displayName,
  isPrimary,
}: {
  type: AccountType;
  displayName: string | null;
  isPrimary: boolean;
}): string {
  if (displayName?.trim()) {
    return displayName.trim();
  }

  if (isPrimary) {
    return "Novera Main Account";
  }

  const labels: Partial<Record<AccountType, string>> = {
    CURRENT: "Novera Current Account",
    SAVINGS: "Novera Savings Account",
    BUSINESS: "Novera Business Account",
    LOAN: "Novera Loan Account",
    WALLET: "Novera Wallet",
  };

  return labels[type] ?? "Novera Account";
}

export function getAccountIconBackgroundClassName(
  kind: AccountKind,
): string {
  const classes: Record<AccountKind, string> = {
    PRIMARY:
      "bg-gradient-to-br from-violet-600 to-blue-600",
    SAVINGS:
      "bg-gradient-to-br from-slate-800 to-black",
    BUSINESS:
      "bg-gradient-to-br from-blue-500 to-blue-700",
    SALARY:
      "bg-gradient-to-br from-violet-400 to-violet-700",
    OTHER:
      "bg-gradient-to-br from-slate-500 to-slate-700",
  };

  return classes[kind];
}

export function formatAccountTransactionDate(
  value: Date | string,
  locale = "en-US",
): string {
  const date =
    value instanceof Date ? value : new Date(value);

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

export function formatAccountTransactionAmount({
  amount,
  currency,
  direction,
}: {
  amount: string | number;
  currency: string;
  direction: TransactionDirection;
}): string {
  const absoluteAmount = Math.abs(Number(amount) || 0);
  const prefix =
    direction === "INCOMING"
      ? "+"
      : direction === "OUTGOING"
        ? "-"
        : "";

  return `${prefix}${formatAccountsCurrency(
    absoluteAmount,
    currency,
  )}`;
}

export function getTransactionLabel({
  merchantName,
  description,
  type,
}: {
  merchantName: string | null;
  description: string | null;
  type: TransactionType;
}): string {
  if (merchantName?.trim()) {
    return merchantName.trim();
  }

  if (description?.trim()) {
    return description.trim();
  }

  return type
    .toLowerCase()
    .split("_")
    .map(
      (word) =>
        `${word.charAt(0).toUpperCase()}${word.slice(1)}`,
    )
    .join(" ");
}

export function formatPercentageChange(
  value: number | null,
): string | null {
  if (value === null || !Number.isFinite(value)) {
    return null;
  }

  const prefix = value > 0 ? "↑ " : value < 0 ? "↓ " : "";
  return `${prefix}${Math.abs(value).toFixed(1)}% vs previous period`;
}

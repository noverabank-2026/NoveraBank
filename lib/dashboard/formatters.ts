const CURRENCY_LABELS: Record<string, string> = {
  EUR: "Euro",
  USD: "US Dollar",
  GBP: "British Pound",
  CHF: "Swiss Franc",
  CAD: "Canadian Dollar",
  JPY: "Japanese Yen",
};

export function formatCurrency(
  value: string | number,
  currency: string,
  locale = "en-US",
): string {
  const numericValue =
    typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(numericValue)) {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    }).format(0);
  }

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericValue);
}

export function formatIbanForDashboard(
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

export function formatMaskedAccountNumber(
  value: string,
): string {
  const normalized = value.replace(/\D/g, "");
  const lastFour = normalized.slice(-4).padStart(4, "0");

  return `•••• ${lastFour}`;
}

export function formatTransactionDate(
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

export function formatTransactionAmount({
  amount,
  currency,
  direction,
}: {
  amount: string | number;
  currency: string;
  direction: "INCOMING" | "OUTGOING" | "INTERNAL";
}): string {
  const numericAmount = Math.abs(Number(amount) || 0);
  const prefix =
    direction === "INCOMING"
      ? "+"
      : direction === "OUTGOING"
        ? "-"
        : "";

  return `${prefix}${formatCurrency(
    numericAmount,
    currency,
  )}`;
}

export function formatUserFullName({
  firstName,
  middleName,
  lastName,
}: {
  firstName: string;
  middleName?: string | null;
  lastName: string;
}): string {
  return [firstName, middleName, lastName]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(" ");
}

export function getDashboardGreeting(
  date = new Date(),
): string {
  const hour = date.getHours();

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 18) {
    return "Good afternoon";
  }

  return "Good evening";
}

export function getCurrencyLabel(
  currency: string,
): string {
  return CURRENCY_LABELS[currency.toUpperCase()] ?? currency;
}

export function getDashboardAccountDisplayName({
  displayName,
  currency,
}: {
  displayName: string | null;
  currency: string;
}): string {
  return (
    displayName?.trim() ||
    `${getCurrencyLabel(currency)} Account`
  );
}

export function getTransactionLabel({
  merchantName,
  description,
  type,
}: {
  merchantName: string | null;
  description: string | null;
  type: string;
}): string {
  return (
    merchantName?.trim() ||
    description?.trim() ||
    type
      .toLowerCase()
      .split("_")
      .map(
        (word) =>
          `${word.charAt(0).toUpperCase()}${word.slice(1)}`,
      )
      .join(" ")
  );
}

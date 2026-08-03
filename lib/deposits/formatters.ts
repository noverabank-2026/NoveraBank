import type {
  DepositLifecycleStatus,
  DepositMethod,
} from "@/lib/deposits/enums";

export function formatDepositMoney(
  amount: number,
  currency = "EUR",
): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function formatUsdtAmount(amount: number): string {
  return `${amount.toFixed(6)} USDT`;
}

export function formatDepositMethod(method: DepositMethod): string {
  return method === "BANK_TRANSFER"
    ? "Bank Transfer"
    : "Crypto USDT (TRC20)";
}

export function formatDepositStatus(
  status: DepositLifecycleStatus,
): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function normalizeIban(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

export function formatIban(value: string): string {
  return normalizeIban(value)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

export function buildPaymentReference({
  format,
  depositReference,
  customerName,
}: {
  format: string;
  depositReference: string;
  customerName: string;
}): string {
  return format
    .replaceAll("{REFERENCE}", depositReference)
    .replaceAll("{CUSTOMER_NAME}", customerName.trim())
    .trim();
}

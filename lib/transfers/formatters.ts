import type { TransferStatus } from "@prisma/client";
import type { TransferDisplayStatus } from "@/lib/transfers/types";

export function formatMoney(amount: string | number, currency: string): string {
  const numeric = Number(amount);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(numeric) ? numeric : 0);
}

export function normalizeIban(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

export function formatIban(value: string): string {
  return normalizeIban(value).match(/.{1,4}/g)?.join(" ") ?? value;
}

export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!name || !domain) return email;
  return `${name.charAt(0)}***@${domain}`;
}

export function maskPhone(phone: string | null): string {
  if (!phone) return "Verified Novera user";
  const compact = phone.replace(/\s+/g, "");
  return `${compact.slice(0, 3)}••••${compact.slice(-2)}`;
}

export function maskAccountNumber(value: string): string {
  return `•••• ${value.slice(-4)}`;
}

export function formatTransferDate(value: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export function mapTransferStatus(status: TransferStatus): TransferDisplayStatus {
  switch (status) {
    case "DRAFT":
      return "DRAFT";
    case "PENDING_AUTHORIZATION":
      return "AUTHORIZATION_REQUIRED";
    case "PENDING":
    case "PENDING_COMPLIANCE":
    case "PROCESSING":
      return "PROCESSING";
    case "COMPLETED":
      return "COMPLETED";
    case "FAILED":
      return "FAILED";
    case "REVERSED":
      return "REVERSED";
    case "CANCELLED":
      return "CANCELLED";
    default:
      return "PROCESSING";
  }
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes safely.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Normalize email addresses.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Normalize phone numbers.
 */
export function normalizePhone(phone: string): string {
  return phone.replace(/\s+/g, "").trim();
}

/**
 * Normalize IBAN.
 */
export function normalizeIban(iban: string): string {
  return iban.replace(/\s+/g, "").toUpperCase();
}

/**
 * Display IBAN in groups of 4 characters.
 */
export function formatIban(iban: string): string {
  return normalizeIban(iban)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

/**
 * Generate absolute URL.
 */
export function absoluteUrl(path = "/"): string {
  const base =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";

  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Mask an email address.
 *
 * john.doe@example.com
 * =>
 * jo******@example.com
 */
export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");

  if (!name || !domain) return email;

  if (name.length <= 2) {
    return `${name[0]}*@${domain}`;
  }

  return `${name.substring(0, 2)}${"*".repeat(
    Math.max(2, name.length - 2),
  )}@${domain}`;
}

/**
 * Mask a phone number.
 */
export function maskPhone(phone: string): string {
  const value = normalizePhone(phone);

  if (value.length <= 4) {
    return value;
  }

  return `${value.slice(0, 3)}******${value.slice(-2)}`;
}

/**
 * Mask an IBAN.
 */
export function maskIban(iban: string): string {
  const value = normalizeIban(iban);

  if (value.length < 8) {
    return value;
  }

  return `${value.slice(0, 4)} **** **** **** ${value.slice(-4)}`;
}

/**
 * Format currency.
 */
export function formatCurrency(
  amount: number,
  currency = "EUR",
  locale = "en-US",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format percentage.
 */
export function formatPercent(
  value: number,
  locale = "en-US",
): string {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits: 2,
  }).format(value);
}

/**
 * Format dates.
 */
export function formatDate(
  date: Date | string,
  locale = "en-US",
): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

/**
 * Format date and time.
 */
export function formatDateTime(
  date: Date | string,
  locale = "en-US",
): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

/**
 * Generate a random reference.
 */
export function generateReference(prefix = "NVR"): string {
  const random = Math.random()
    .toString(36)
    .substring(2, 10)
    .toUpperCase();

  return `${prefix}-${Date.now()}-${random}`;
}

/**
 * Sleep helper.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Check if a value is empty.
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;

  if (typeof value === "string") {
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

/**
 * Convert unknown error to string.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unexpected error.";
}
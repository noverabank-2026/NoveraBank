export function normalizeCountryCode(value: string): string {
  return value.trim().toUpperCase();
}

export function normalizeCurrency(value: string): string {
  return value.trim().toUpperCase();
}

export function normalizeAccountHolderName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function normalizeNickname(
  value: string | null | undefined,
): string | null {
  const normalized = value?.trim().replace(/\s+/g, " ") ?? "";
  return normalized || null;
}

export function normalizeBic(
  value: string | null | undefined,
): string | null {
  const normalized = value?.replace(/\s+/g, "").toUpperCase() ?? "";
  return normalized || null;
}

export function normalizeWalletIdentifier(value: string): string {
  return value.trim();
}

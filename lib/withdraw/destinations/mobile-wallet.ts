export function validateWalletEmail(
  value: string | null | undefined,
): boolean {
  return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function validateWalletPhone(
  value: string | null | undefined,
): boolean {
  return (
    !value ||
    /^\+?[1-9]\d{7,14}$/.test(value.replace(/\s+/g, ""))
  );
}

export function validateWalletIdentifier(value: string): boolean {
  return value.trim().length >= 3;
}

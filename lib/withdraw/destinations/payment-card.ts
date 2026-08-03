export function validateCardLast4(value: string): boolean {
  return /^\d{4}$/.test(value);
}

export function validateCardExpiry(
  month: number,
  year: number,
): boolean {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return false;
  }

  if (!Number.isInteger(year) || year < 2000) {
    return false;
  }

  return new Date(year, month, 0, 23, 59, 59, 999).getTime() >=
    Date.now();
}

export function validateProviderToken(value: string): boolean {
  return value.trim().length >= 12;
}

import { randomInt } from "node:crypto";

export function passesLuhn(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  let sum = 0;
  let alternate = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (alternate) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    alternate = !alternate;
  }

  return digits.length >= 12 && sum % 10 === 0;
}

export function generateTestCardLast4(): string {
  return String(randomInt(0, 10000)).padStart(4, "0");
}

export function assertSafeCardLast4(last4: string): string {
  if (!/^\d{4}$/.test(last4)) {
    throw new Error("Card last4 must contain exactly four digits.");
  }
  return last4;
}

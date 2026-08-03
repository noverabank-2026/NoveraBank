import {
  hashDestinationValue,
} from "@/lib/withdraw/destinations/encryption";

export function normalizeIban(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

export function isValidIban(value: string): boolean {
  const iban = normalizeIban(value);

  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) {
    return false;
  }

  const rearranged = `${iban.slice(4)}${iban.slice(0, 4)}`;
  const numeric = rearranged
    .split("")
    .map((character) =>
      /\d/.test(character)
        ? character
        : String(character.charCodeAt(0) - 55),
    )
    .join("");

  let remainder = 0;

  for (const digit of numeric) {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }

  return remainder === 1;
}

export function validateBic(
  value: string | null | undefined,
): boolean {
  if (!value) return true;
  return /^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(
    value.replace(/\s+/g, "").toUpperCase(),
  );
}

export function buildIbanHash(iban: string): string {
  return hashDestinationValue(normalizeIban(iban));
}

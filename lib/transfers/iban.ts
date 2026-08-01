import { NOVERA_BANK_CODE } from "@/lib/transfers/constants";
import { TransferServiceError } from "@/lib/transfers/errors";
import { formatIban, normalizeIban } from "@/lib/transfers/formatters";

export function isValidIbanChecksum(value: string): boolean {
  const iban = normalizeIban(value);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) return false;

  const rearranged = `${iban.slice(4)}${iban.slice(0, 4)}`;
  let remainder = 0;

  for (const character of rearranged) {
    const expanded =
      character >= "A" && character <= "Z"
        ? String(character.charCodeAt(0) - 55)
        : character;

    for (const digit of expanded) {
      remainder = (remainder * 10 + Number(digit)) % 97;
    }
  }

  return remainder === 1;
}

export function assertNoveraIban(value: string): {
  normalized: string;
  formatted: string;
} {
  const normalized = normalizeIban(value);

  if (normalized.length !== 22 || !normalized.startsWith("DE")) {
    throw new TransferServiceError(
      "INVALID_IBAN",
      "Enter a valid German Novera IBAN.",
      422,
    );
  }

  if (!isValidIbanChecksum(normalized)) {
    throw new TransferServiceError(
      "INVALID_IBAN_CHECKSUM",
      "The IBAN checksum is invalid.",
      422,
    );
  }

  if (normalized.slice(4, 12) !== NOVERA_BANK_CODE) {
    throw new TransferServiceError(
      "EXTERNAL_IBAN_NOT_SUPPORTED",
      "External bank transfers are not available in this flow.",
      422,
    );
  }

  return { normalized, formatted: formatIban(normalized) };
}

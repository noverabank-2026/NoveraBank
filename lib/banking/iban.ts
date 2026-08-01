import {
  GERMAN_IBAN_LENGTH,
  NOVERA_ACCOUNT_NUMBER_LENGTH,
  NOVERA_IBAN_COUNTRY_CODE,
  NOVERA_INTERNAL_BANK_CODE,
} from "@/lib/banking/constants";
import type { GeneratedNoveraIban } from "@/lib/banking/types";

const GERMAN_IBAN_PATTERN = /^DE\d{20}$/;
const ACCOUNT_NUMBER_PATTERN = /^\d{10}$/;
const BANK_CODE_PATTERN = /^\d{8}$/;

export function normalizeIban(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/[\s-]+/g, "")
    .toUpperCase();
}

export function formatIban(value: string): string {
  const normalized = normalizeIban(value);

  return normalized.match(/.{1,4}/g)?.join(" ") ?? normalized;
}

function convertLettersToDigits(value: string): string {
  let result = "";

  for (const character of value.toUpperCase()) {
    if (character >= "A" && character <= "Z") {
      result += String(character.charCodeAt(0) - 55);
      continue;
    }

    if (character >= "0" && character <= "9") {
      result += character;
      continue;
    }

    throw new Error("IBAN contains unsupported characters.");
  }

  return result;
}

function calculateMod97(numericValue: string): number {
  let remainder = 0;

  for (const character of numericValue) {
    remainder = (remainder * 10 + Number(character)) % 97;
  }

  return remainder;
}

export function calculateIbanCheckDigits({
  countryCode = NOVERA_IBAN_COUNTRY_CODE,
  bankCode = NOVERA_INTERNAL_BANK_CODE,
  accountNumber,
}: {
  countryCode?: "DE";
  bankCode?: string;
  accountNumber: string;
}): string {
  const normalizedBankCode = bankCode.trim();
  const normalizedAccountNumber = accountNumber.trim();

  if (!BANK_CODE_PATTERN.test(normalizedBankCode)) {
    throw new Error("The bank code must contain exactly 8 digits.");
  }

  if (!ACCOUNT_NUMBER_PATTERN.test(normalizedAccountNumber)) {
    throw new Error("The account number must contain exactly 10 digits.");
  }

  const bban = `${normalizedBankCode}${normalizedAccountNumber}`;
  const rearranged = `${bban}${countryCode}00`;
  const numericValue = convertLettersToDigits(rearranged);
  const checkDigits = 98 - calculateMod97(numericValue);

  return String(checkDigits).padStart(2, "0");
}

export function generateGermanIban({
  accountNumber,
  bankCode = NOVERA_INTERNAL_BANK_CODE,
}: {
  accountNumber: string;
  bankCode?: string;
}): GeneratedNoveraIban {
  const normalizedAccountNumber = accountNumber.trim();
  const normalizedBankCode = bankCode.trim();

  if (
    normalizedAccountNumber.length !==
      NOVERA_ACCOUNT_NUMBER_LENGTH ||
    !ACCOUNT_NUMBER_PATTERN.test(normalizedAccountNumber)
  ) {
    throw new Error(
      `The account number must contain exactly ${NOVERA_ACCOUNT_NUMBER_LENGTH} digits.`,
    );
  }

  if (!BANK_CODE_PATTERN.test(normalizedBankCode)) {
    throw new Error("The bank code must contain exactly 8 digits.");
  }

  const checkDigits = calculateIbanCheckDigits({
    countryCode: NOVERA_IBAN_COUNTRY_CODE,
    bankCode: normalizedBankCode,
    accountNumber: normalizedAccountNumber,
  });

  const iban =
    `${NOVERA_IBAN_COUNTRY_CODE}${checkDigits}` +
    `${normalizedBankCode}${normalizedAccountNumber}`;

  if (!validateGermanIban(iban)) {
    throw new Error("The generated German IBAN is invalid.");
  }

  return {
    iban,
    formattedIban: formatIban(iban),
    countryCode: NOVERA_IBAN_COUNTRY_CODE,
    checkDigits,
    bankCode: normalizedBankCode,
    accountNumber: normalizedAccountNumber,
  };
}

export function validateGermanIban(value: string): boolean {
  const normalized = normalizeIban(value);

  if (
    normalized.length !== GERMAN_IBAN_LENGTH ||
    !GERMAN_IBAN_PATTERN.test(normalized)
  ) {
    return false;
  }

  const rearranged = `${normalized.slice(4)}${normalized.slice(0, 4)}`;

  try {
    return calculateMod97(convertLettersToDigits(rearranged)) === 1;
  } catch {
    return false;
  }
}

export function isNoveraIban(value: string): boolean {
  const normalized = normalizeIban(value);

  return (
    validateGermanIban(normalized) &&
    normalized.slice(4, 12) === NOVERA_INTERNAL_BANK_CODE
  );
}

export function extractBankCodeFromIban(value: string): string | null {
  const normalized = normalizeIban(value);

  if (!validateGermanIban(normalized)) {
    return null;
  }

  return normalized.slice(4, 12);
}

export function extractAccountNumberFromIban(
  value: string,
): string | null {
  const normalized = normalizeIban(value);

  if (!validateGermanIban(normalized)) {
    return null;
  }

  return normalized.slice(12, 22);
}

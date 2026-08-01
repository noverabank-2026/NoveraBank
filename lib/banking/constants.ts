/**
 * Novera Bank internal banking constants.
 *
 * These identifiers are used only inside the Novera Bank test environment.
 * They are deliberately centralized so IBAN generation, validation and
 * account provisioning always use the same configuration.
 */

function readRequiredDigits(
  value: string | undefined,
  fallback: string,
  length: number,
  variableName: string,
): string {
  const resolved = value?.trim() || fallback;

  if (!new RegExp(`^\\d{${length}}$`).test(resolved)) {
    throw new Error(
      `${variableName} must contain exactly ${length} digits.`,
    );
  }

  return resolved;
}

function readCountryCode(value: string | undefined): "DE" {
  const resolved = (value?.trim() || "DE").toUpperCase();

  if (resolved !== "DE") {
    throw new Error(
      "NOVERA_IBAN_COUNTRY_CODE must be DE for German IBAN generation.",
    );
  }

  return "DE";
}

function readCurrency(value: string | undefined): string {
  const resolved = (value?.trim() || "EUR").toUpperCase();

  if (!/^[A-Z]{3}$/.test(resolved)) {
    throw new Error(
      "NOVERA_DEFAULT_CURRENCY must contain exactly three letters.",
    );
  }

  return resolved;
}

function readBic(value: string | undefined): string {
  const resolved = (value?.trim() || "NOVRDEFFXXX").toUpperCase();

  if (!/^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(resolved)) {
    throw new Error(
      "NOVERA_INTERNAL_BIC must be a valid 8 or 11 character BIC.",
    );
  }

  return resolved;
}

export const NOVERA_IBAN_COUNTRY_CODE = readCountryCode(
  process.env.NOVERA_IBAN_COUNTRY_CODE,
);

export const NOVERA_INTERNAL_BANK_CODE = readRequiredDigits(
  process.env.NOVERA_INTERNAL_BANK_CODE,
  "20220800",
  8,
  "NOVERA_INTERNAL_BANK_CODE",
);

export const NOVERA_INTERNAL_BIC = readBic(
  process.env.NOVERA_INTERNAL_BIC,
);

export const NOVERA_DEFAULT_CURRENCY = readCurrency(
  process.env.NOVERA_DEFAULT_CURRENCY,
);

export const NOVERA_ACCOUNT_NUMBER_LENGTH = 10;
export const NOVERA_BANK_CODE_LENGTH = 8;
export const GERMAN_IBAN_LENGTH = 22;
export const IBAN_CHECK_DIGIT_LENGTH = 2;

export const ACCOUNT_NUMBER_GENERATION_MAX_ATTEMPTS = 40;
export const ACCOUNT_PROVISIONING_MAX_ATTEMPTS = 8;

export const NOVERA_PRIMARY_ACCOUNT_DISPLAY_NAME =
  "Novera Main Account";

export const NOVERA_LEDGER_CODE_PREFIX = "CUSTOMER";

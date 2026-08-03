export const DEPOSIT_CURRENCY = "EUR" as const;
export const DEPOSIT_CRYPTO_ASSET = "USDT" as const;
export const DEPOSIT_CRYPTO_NETWORK = "TRC20" as const;

export const BANK_TRANSFER_METHOD_CODE = "NOVERA_BANK_TRANSFER_EUR";
export const CRYPTO_USDT_TRC20_METHOD_CODE = "NOVERA_USDT_TRC20";

export const SUPPORTED_DEPOSIT_METHOD_CODES = [
  BANK_TRANSFER_METHOD_CODE,
  CRYPTO_USDT_TRC20_METHOD_CODE,
] as const;

export const DEPOSIT_REFERENCE_PREFIX = "NVR-DEP";
export const DEFAULT_DEPOSIT_EXPIRY_MINUTES = 24 * 60;
export const DEPOSIT_PROOF_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const DEPOSIT_PROOF_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

export const DEFAULT_BANK_PROCESSING_MESSAGE =
  "Instant SEPA transfers are usually credited within 10–20 minutes. Standard bank transfers may take up to 24 hours before the funds become available in your Novera account.";

export const DEFAULT_CRYPTO_PROCESSING_MESSAGE =
  "Once you submit your payment confirmation, deposits sent via the TRC20 network are normally credited within 5–10 minutes after blockchain confirmation.";

export const DEFAULT_CRYPTO_WARNING =
  "Only send USDT using the TRC20 network. Deposits sent through another blockchain network may be permanently lost.";

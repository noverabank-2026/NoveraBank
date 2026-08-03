export const DepositMethod = {
  BANK_TRANSFER: "BANK_TRANSFER",
  CRYPTO_USDT_TRC20: "CRYPTO_USDT_TRC20",
} as const;

export type DepositMethod =
  (typeof DepositMethod)[keyof typeof DepositMethod];

export const DepositLifecycleStatus = {
  CREATED: "CREATED",
  AWAITING_PAYMENT: "AWAITING_PAYMENT",
  PROOF_SUBMITTED: "PROOF_SUBMITTED",
  UNDER_REVIEW: "UNDER_REVIEW",
  PAYMENT_DETECTED: "PAYMENT_DETECTED",
  CONFIRMED: "CONFIRMED",
  CREDITED: "CREDITED",
  REJECTED: "REJECTED",
  EXPIRED: "EXPIRED",
  CANCELLED: "CANCELLED",
} as const;

export type DepositLifecycleStatus =
  (typeof DepositLifecycleStatus)[keyof typeof DepositLifecycleStatus];

export const DepositProofStatus = {
  NOT_UPLOADED: "NOT_UPLOADED",
  UPLOADED: "UPLOADED",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
} as const;

export type DepositProofStatus =
  (typeof DepositProofStatus)[keyof typeof DepositProofStatus];

export const DepositMetadataVersion = 1 as const;

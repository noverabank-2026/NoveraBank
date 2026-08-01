import {
  WithdrawalMethodType,
  WithdrawalStatus,
} from "@prisma/client";

export const WITHDRAW_DEFAULT_CURRENCY = "EUR";
export const WITHDRAW_MINIMUM_AMOUNT = 10;
export const WITHDRAW_MAXIMUM_AMOUNT = 10_000;
export const WITHDRAW_DEFAULT_DAILY_LIMIT = 5_000;
export const WITHDRAW_DEFAULT_MONTHLY_LIMIT = 25_000;
export const WITHDRAW_QUOTE_TTL_MINUTES = 10;
export const WITHDRAW_HISTORY_PAGE_SIZE = 20;
export const WITHDRAW_MAX_HISTORY_PAGE_SIZE = 100;
export const WITHDRAW_REFERENCE_PREFIX = "WDR";
export const WITHDRAW_IDEMPOTENCY_SCOPE = "withdrawal.confirm";
export const WITHDRAW_TERMS_VERSION = "1.0";

export const WITHDRAWAL_TERMINAL_STATUSES = [
  WithdrawalStatus.COMPLETED,
  WithdrawalStatus.FAILED,
  WithdrawalStatus.CANCELLED,
] as const;

export const WITHDRAWAL_METHOD_ORDER = [
  WithdrawalMethodType.BANK_TRANSFER,
  WithdrawalMethodType.DEBIT_CARD,
  WithdrawalMethodType.MOBILE_WALLET,
  WithdrawalMethodType.NOVERA_WALLET,
] as const;

export const WITHDRAWAL_METHOD_LABELS: Record<
  WithdrawalMethodType,
  string
> = {
  BANK_TRANSFER: "Bank Transfer",
  DEBIT_CARD: "Debit / Credit Card",
  MOBILE_WALLET: "Mobile Wallet",
  NOVERA_WALLET: "Novera Wallet",
};

export const WITHDRAWAL_METHOD_DESCRIPTIONS: Record<
  WithdrawalMethodType,
  string
> = {
  BANK_TRANSFER: "Transfer to your bank account",
  DEBIT_CARD: "Withdraw to your saved payment card",
  MOBILE_WALLET: "Withdraw to a supported mobile wallet",
  NOVERA_WALLET: "Transfer to your Novera wallet",
};

export const WITHDRAWAL_METHOD_PROCESSING_LABELS: Record<
  WithdrawalMethodType,
  string
> = {
  BANK_TRANSFER: "Usually processed within 1–2 business days",
  DEBIT_CARD: "Usually processed within a few minutes",
  MOBILE_WALLET: "Usually processed within a few minutes",
  NOVERA_WALLET: "Usually processed instantly",
};

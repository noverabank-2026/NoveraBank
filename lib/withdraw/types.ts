import type {
  AccountStatus,
  KycStatus,
  Prisma,
  RiskLevel,
  WithdrawalComplianceStatus,
  WithdrawalMethodType,
  WithdrawalStatus,
} from "@prisma/client";

import type {
  WithdrawalDestinationView,
} from "@/lib/withdraw/destinations/types";

export type WithdrawAccount = {
  id: string;
  publicId: string;
  accountNumber: string;
  iban: string | null;
  displayName: string;
  currency: string;
  countryCode: string;
  status: AccountStatus;
  availableBalance: string;
  currentBalance: string;
  reservedBalance: string;
};

export type WithdrawMethod = {
  id: string;
  publicId: string;
  code: string;
  name: string;
  provider: string;
  type: WithdrawalMethodType;
  enabled: boolean;
  country: string | null;
  currency: string | null;
  processingTimeMinutes: number | null;
  processingTimeDescription: string;
  minimumAmount: string;
  maximumAmount: string | null;
  fixedFee: string;
  percentageFee: string;
  supportsInstantWithdrawal: boolean;
  supportsRecurringWithdrawal: boolean;
  priority: number;
  metadata: Record<string, unknown> | null;
};

export type WithdrawFeeBreakdown = {
  fixedFee: string;
  percentageFee: string;
  taxes: string;
  totalFee: string;
};

export type WithdrawLimitSnapshot = {
  perTransaction: string;
  daily: string;
  monthly: string;
  dailyUsed: string;
  monthlyUsed: string;
  dailyRemaining: string;
  monthlyRemaining: string;
  currency: string;
};

export type WithdrawCalculation = {
  amount: string;
  fee: WithdrawFeeBreakdown;
  totalDeduction: string;
  customerReceives: string;
  currency: string;
  receiveCurrency: string;
  exchangeRate: string | null;
};

export type WithdrawEligibilityContext = {
  userId: string;
  accountId: string;
  accountStatus: AccountStatus;
  accountOwnerId: string;
  accountCurrency: string;
  accountCountryCode: string;
  availableBalance: string;
  kycStatus: KycStatus | null;
  riskLevel: RiskLevel | null;
  amount: string;
  method: WithdrawMethod;
  limits: WithdrawLimitSnapshot;
  destination?: WithdrawalDestinationView | null;
};

export type WithdrawEligibilityResult = {
  eligible: boolean;
  reasons: string[];
  requiresManualReview: boolean;
};

export type WithdrawSecurityContext = {
  userId: string;
  accountId: string;
  amount: string;
  currency: string;
  methodType: WithdrawalMethodType;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type WithdrawSecurityAssessment = {
  allowed: boolean;
  riskScore: number;
  requiresManualReview: boolean;
  reasons: string[];
};

export type WithdrawQuoteInput = {
  userId: string;
  accountId: string;
  methodId: string;
  destinationId?: string | null;
  amount: string;
  currency: string;
  destinationDetails?: Record<string, unknown> | null;
};

export type WithdrawQuoteResult = {
  quoteId: string;
  quoteToken: string;
  expiresAt: string;
  account: WithdrawAccount;
  method: WithdrawMethod;
  destination: WithdrawalDestinationView | null;
  calculation: WithdrawCalculation;
  limits: WithdrawLimitSnapshot;
  eligibility: WithdrawEligibilityResult;
};

export type ConfirmWithdrawInput = {
  userId: string;
  quoteToken: string;
  idempotencyKey: string;
  destinationId?: string | null;
  termsAccepted: boolean;
  termsVersion?: string;
  destinationDetails?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type ConfirmWithdrawResult = {
  id: string;
  publicId: string;
  reference: string;
  status: WithdrawalStatus;
  complianceStatus: WithdrawalComplianceStatus;
  amount: string;
  currency: string;
  fee: string;
  processingTime: number | null;
  createdAt: string;
};

export type WithdrawalHistoryItem = {
  id: string;
  publicId: string;
  reference: string;
  status: WithdrawalStatus;
  complianceStatus: WithdrawalComplianceStatus;
  amount: string;
  currency: string;
  fee: string;
  processingTime: number | null;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  failedAt: string | null;
  failureReason: string | null;

  method: {
    name: string;
    type: WithdrawalMethodType;
  };

  account: {
    displayName: string;
    iban: string | null;
  };
};

export type WithdrawalHistoryResult = {
  items: WithdrawalHistoryItem[];
  nextCursor: string | null;
};

/**
 * Public and serializable representation of a withdrawal receipt.
 *
 * Sensitive destination information must never be included here.
 * The IBAN must always be masked before creating this object.
 */
export type WithdrawalReceipt = {
  reference: string;
  status: WithdrawalStatus;
  method: string;
  accountName: string;
  maskedIban: string | null;
  amount: string;
  fee: string;
  totalDeduction: string;
  currency: string;
  createdAt: string;
  completedAt: string | null;
};

export type WithdrawErrorCode =
  | "USER_NOT_FOUND"
  | "ACCOUNT_NOT_FOUND"
  | "ACCOUNT_NOT_OWNED"
  | "ACCOUNT_UNAVAILABLE"
  | "METHOD_NOT_FOUND"
  | "METHOD_UNAVAILABLE"
  | "DESTINATION_NOT_FOUND"
  | "DESTINATION_UNAVAILABLE"
  | "DESTINATION_METHOD_MISMATCH"
  | "DESTINATION_CURRENCY_MISMATCH"
  | "DESTINATION_COUNTRY_MISMATCH"
  | "INVALID_AMOUNT"
  | "CURRENCY_MISMATCH"
  | "INSUFFICIENT_BALANCE"
  | "LIMIT_EXCEEDED"
  | "KYC_REQUIRED"
  | "SECURITY_REVIEW_REQUIRED"
  | "QUOTE_NOT_FOUND"
  | "QUOTE_EXPIRED"
  | "QUOTE_ALREADY_USED"
  | "TERMS_REQUIRED"
  | "IDEMPOTENCY_CONFLICT"
  | "WITHDRAWAL_CREATION_FAILED";

export class WithdrawError extends Error {
  readonly code: WithdrawErrorCode;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(
    code: WithdrawErrorCode,
    message: string,
    status = 400,
    details?: Record<string, unknown>,
  ) {
    super(message);

    this.name = "WithdrawError";
    this.code = code;
    this.status = status;
    this.details = details;

    Object.setPrototypeOf(
      this,
      WithdrawError.prototype,
    );
  }
}

export function toInputJsonValue(
  value: Record<string, unknown>,
): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}
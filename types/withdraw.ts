import type {
  AccountStatus,
  WithdrawalComplianceStatus,
  WithdrawalMethodType,
  WithdrawalStatus,
} from "@prisma/client";

import type {
  WithdrawalDestinationView,
} from "@/lib/withdraw/destinations/types";
import type {
  WithdrawalHistoryPage,
  WithdrawalHistoryRecord,
} from "@/types/withdrawal-history";
import type {
  WithdrawalMethodView,
} from "@/types/withdrawal-method";

export type WithdrawalAccountView = {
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

export type WithdrawalFeeBreakdownView = {
  fixedFee: string;
  percentageFee: string;
  taxes: string;
  totalFee: string;
};

export type WithdrawalCalculationView = {
  amount: string;
  fee: WithdrawalFeeBreakdownView;
  totalDeduction: string;
  customerReceives: string;
  currency: string;
  receiveCurrency: string;
  exchangeRate: string | null;
};

export type WithdrawalLimitSnapshotView = {
  perTransaction: string;
  daily: string;
  monthly: string;
  dailyUsed: string;
  monthlyUsed: string;
  dailyRemaining: string;
  monthlyRemaining: string;
  currency: string;
};

export type WithdrawalEligibilityView = {
  eligible: boolean;
  reasons: string[];
  requiresManualReview: boolean;
};

export type WithdrawalQuoteView = {
  quoteId: string;
  quoteToken: string;
  expiresAt: string;
  account: WithdrawalAccountView;
  method: WithdrawalMethodView;
  destination: WithdrawalDestinationView | null;
  calculation: WithdrawalCalculationView;
  limits: WithdrawalLimitSnapshotView;
  eligibility: WithdrawalEligibilityView;
};

export type CreateWithdrawalQuotePayload = {
  accountId: string;
  methodId: string;
  destinationId?: string | null;
  amount: string;
  currency: string;
  destinationDetails?: Record<string, unknown> | null;
};

export type CreateWithdrawalQuoteSuccessResponse = {
  success: true;
  message: string;
  quote: WithdrawalQuoteView;
};

export type ConfirmWithdrawalPayload = {
  quoteToken: string;
  idempotencyKey: string;
  destinationId?: string | null;
  termsAccepted: true;
  termsVersion?: string;
  destinationDetails?: Record<string, unknown> | null;
};

export type DirectConfirmWithdrawalPayload = {
  accountId: string;
  methodId: string;
  destinationId?: string | null;
  amount: string;
  currency: string;
  termsAccepted: true;
  termsVersion?: string;
  idempotencyKey: string;
  destinationDetails?: Record<string, unknown> | null;
};

export type ConfirmedWithdrawalView = {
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

export type ConfirmWithdrawalSuccessResponse = {
  success: true;
  message: string;
  withdrawal: ConfirmedWithdrawalView;
};

export type WithdrawalLimitsSuccessResponse = {
  success: true;
  account: {
    id: string;
    publicId: string;
    currency: string;
  };
  limits: WithdrawalLimitSnapshotView;
};

export type WithdrawalReceiptView = {
  reference: string;
  status: WithdrawalStatus;
  method: string;
  accountName: string;
  maskedIban: string | null;
  destinationName?: string | null;
  destinationIdentifier?: string | null;
  amount: string;
  fee: string;
  totalDeduction: string;
  currency: string;
  createdAt: string;
  completedAt: string | null;
};

export type WithdrawalReceiptSuccessResponse = {
  success: true;
  receipt: WithdrawalReceiptView;
};

export type WithdrawalApiErrorResponse = {
  success: false;
  code: string;
  message: string;
  details?: Record<string, unknown>;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type CreateWithdrawalQuoteResponse =
  | CreateWithdrawalQuoteSuccessResponse
  | WithdrawalApiErrorResponse;

export type ConfirmWithdrawalResponse =
  | ConfirmWithdrawalSuccessResponse
  | WithdrawalApiErrorResponse;

export type WithdrawalLimitsResponse =
  | WithdrawalLimitsSuccessResponse
  | WithdrawalApiErrorResponse;

export type WithdrawalReceiptResponse =
  | WithdrawalReceiptSuccessResponse
  | WithdrawalApiErrorResponse;

export type WithdrawalMethodSelection = {
  methodId: string;
  methodType: WithdrawalMethodType;
};

export type WithdrawalDestinationSelection = {
  destinationId: string;
  destination: WithdrawalDestinationView;
};

export type WithdrawalDraft = {
  account: WithdrawalAccountView;
  method: WithdrawalMethodView;
  destination: WithdrawalDestinationView | null;
  destinationId: string | null;
  amount: string;
  currency: string;
  destinationDetails?: Record<string, unknown> | null;
  quote: WithdrawalQuoteView | null;
};

export type WithdrawalFlowStep =
  | "FORM"
  | "REVIEW"
  | "PROCESSING"
  | "SUCCESS"
  | "FAILED";

export type WithdrawalFlowState = {
  step: WithdrawalFlowStep;
  draft: WithdrawalDraft | null;
  confirmedWithdrawal: ConfirmedWithdrawalView | null;
  error: WithdrawalApiErrorResponse | null;
};

export type {
  WithdrawalDestinationView,
  WithdrawalHistoryPage,
  WithdrawalHistoryRecord,
  WithdrawalMethodView,
};
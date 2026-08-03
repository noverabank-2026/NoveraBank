import type {
  LoanApplicationStatus,
} from "@prisma/client";

export const ADMIN_LOAN_ACTIONS = [
  "approve",
  "fund",
  "reject",
  "cancel",
  "request-info",
] as const;

export type AdminLoanAction =
  (typeof ADMIN_LOAN_ACTIONS)[number];

export const ADMIN_LOAN_STATUS = [
  "PENDING",
  "WAITING_DOCUMENTS",
  "APPROVED",
  "FUNDED",
  "REJECTED",
  "CANCELLED",
] as const;

export type AdminLoanStatus =
  (typeof ADMIN_LOAN_STATUS)[number];

export type LoanActionRequest = Readonly<{
  loanId: string;
  action: AdminLoanAction;
  message?: string;
}>;

export type LoanActionResult =
  Readonly<{
    success: boolean;
    status: LoanApplicationStatus;
    message: string;
  }>;

export type LoanHistoryEntry =
  Readonly<{
    status: LoanApplicationStatus;
    title: string;
    description: string;
    createdAt: Date;
    createdBy: string;
  }>;

export type LoanFundingResult =
  Readonly<{
    transactionId: string;
    accountId: string;
    balanceAfter: string;
  }>;
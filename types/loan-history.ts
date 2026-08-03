import type {
  LoanApplicationStatus,
  LoanInstallmentStatus,
  LoanStatus,
} from "@prisma/client";

export type LoanHistoryEventType =
  | "APPLICATION_CREATED"
  | "APPLICATION_SUBMITTED"
  | "APPLICATION_STATUS_CHANGED"
  | "APPLICATION_REVIEWED"
  | "APPLICATION_APPROVED"
  | "APPLICATION_REJECTED"
  | "LOAN_CREATED"
  | "LOAN_STATUS_CHANGED"
  | "LOAN_DISBURSED"
  | "INSTALLMENT_DUE"
  | "INSTALLMENT_STATUS_CHANGED"
  | "PAYMENT_RECORDED"
  | "LOAN_CLOSED";

export type LoanHistoryEvent = {
  id: string;
  loanId: string | null;
  applicationId: string | null;
  type: LoanHistoryEventType;
  title: string;
  description: string | null;
  occurredAt: string;
  applicationStatus?: LoanApplicationStatus;
  loanStatus?: LoanStatus;
  installmentStatus?: LoanInstallmentStatus;
  amount?: number;
  currency?: string;
  reference?: string;
};

export type LoanHistoryResponse = {
  success: boolean;
  events: LoanHistoryEvent[];
};

export type LoanHistoryFilter = {
  loanId?: string;
  applicationId?: string;
  from?: string;
  to?: string;
  limit?: number;
};

import type {
  LoanApplicationStatus,
  LoanStatus,
  LoanType,
} from "@prisma/client";

export type AdminLoanAction =
  | "APPROVE"
  | "REJECT"
  | "REQUEST_INFORMATION"
  | "FUND";

export type AdminLoanActionInput =
  | {
      action: "APPROVE";
      approvedAmount: string;
      annualInterestRate: string;
      termMonths: number;
      reason?: string;
    }
  | {
      action: "REJECT";
      reason: string;
      rejectionCode?: string;
    }
  | {
      action: "REQUEST_INFORMATION";
      message: string;
    }
  | {
      action: "FUND";
      accountId?: string;
      idempotencyKey: string;
    };

export type AdminLoanActor = {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
};

export type AdminLoanActionContext = {
  applicationId: string;
  actor: AdminLoanActor;
  input: AdminLoanActionInput;
};

export type AdminLoanActionResult = {
  applicationId: string;
  publicId: string;
  applicationStatus: LoanApplicationStatus;
  loanId: string | null;
  loanNumber: string | null;
  loanStatus: LoanStatus | null;
  transactionId: string | null;
  transactionReference: string | null;
  message: string;
};

export type LoanHistoryEvent = {
  id: string;
  applicationId: string;
  decision: string;
  decidedById: string | null;
  riskScore: number | null;
  creditScore: number | null;
  approvedAmount: string | null;
  interestRate: string | null;
  termMonths: number | null;
  reason: string | null;
  decisionData: unknown;
  createdAt: string;
};

export type FundableLoanApplication = {
  id: string;
  publicId: string;
  userId: string;
  type: LoanType;
  status: LoanApplicationStatus;
  currency: string;
  approvedAmount: string;
  approvedInterestRate: string;
  approvedTermMonths: number;
  approvedAt: string | null;
};

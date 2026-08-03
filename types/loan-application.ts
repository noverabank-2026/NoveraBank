import type {
  LoanApplicationStatus,
  LoanType,
  Prisma,
} from "@prisma/client";

export const loanApplicationCoreSelect = {
  id: true,
  publicId: true,
  userId: true,
  type: true,
  status: true,
  requestedAmount: true,
  currency: true,
  requestedTermMonths: true,
  purpose: true,
  employmentStatus: true,
  employerName: true,
  monthlyIncome: true,
  monthlyExpenses: true,
  existingDebt: true,
  creditScore: true,
  riskScore: true,
  approvedAmount: true,
  approvedInterestRate: true,
  approvedTermMonths: true,
  submittedAt: true,
  reviewedAt: true,
  approvedAt: true,
  rejectedAt: true,
  rejectionCode: true,
  rejectionReason: true,
  expiresAt: true,
  metadata: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.LoanApplicationSelect;

export type LoanApplicationRecord =
  Prisma.LoanApplicationGetPayload<{
    select: typeof loanApplicationCoreSelect;
  }>;

export type LoanApplicationInput = {
  type: LoanType;
  requestedAmount: number;
  currency: string;
  requestedTermMonths: number;
  purpose?: string | null;
  employmentStatus?: string | null;
  employerName?: string | null;
  monthlyIncome?: number | null;
  monthlyExpenses?: number | null;
  existingDebt?: number | null;
  preferredRepaymentDay?: number | null;
  termsAccepted: true;
};

export type LoanApplicationMetadata = {
  preferredRepaymentDay?: number | null;
  termsAcceptedAt?: string | null;
  indicativeBalanceRequirement?: number;
  balanceRequirementRate?: number;
  estimatedInterestRate?: number;
  estimatedMonthlyPayment?: number;
  estimatedTotalRepayment?: number;
  source?: string;
};

export type LoanApplicationView = {
  id: string;
  publicId: string;
  type: LoanType;
  status: LoanApplicationStatus;
  requestedAmount: number;
  currency: string;
  requestedTermMonths: number;
  purpose: string | null;
  employmentStatus: string | null;
  employerName: string | null;
  monthlyIncome: number | null;
  monthlyExpenses: number | null;
  existingDebt: number | null;
  creditScore: number | null;
  riskScore: number | null;
  approvedAmount: number | null;
  approvedInterestRate: number | null;
  approvedTermMonths: number | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  rejectionCode: string | null;
  rejectionReason: string | null;
  expiresAt: string | null;
  metadata: LoanApplicationMetadata | null;
  createdAt: string;
  updatedAt: string;
};

export type LoanApplicationResponse = {
  success: boolean;
  application?: LoanApplicationView;
  message?: string;
  code?: string;
};

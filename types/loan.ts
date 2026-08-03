import type {
  LoanStatus,
  LoanType,
  Prisma,
} from "@prisma/client";

export const loanCoreSelect = {
  id: true,
  publicId: true,
  applicationId: true,
  userId: true,
  disbursementAccountId: true,
  loanNumber: true,
  type: true,
  status: true,
  principalAmount: true,
  outstandingPrincipal: true,
  currency: true,
  annualInterestRate: true,
  annualPercentageRate: true,
  termMonths: true,
  installmentAmount: true,
  totalRepayable: true,
  disbursedAt: true,
  firstPaymentDate: true,
  maturityDate: true,
  nextPaymentDate: true,
  closedAt: true,
  defaultedAt: true,
  metadata: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.LoanSelect;

export type LoanRecord =
  Prisma.LoanGetPayload<{
    select: typeof loanCoreSelect;
  }>;

export type LoanAmount = {
  value: number;
  currency: string;
};

export type LoanSummary = {
  id: string;
  publicId: string;
  loanNumber: string;
  type: LoanType;
  status: LoanStatus;
  principalAmount: number;
  outstandingPrincipal: number;
  installmentAmount: number;
  annualInterestRate: number;
  annualPercentageRate: number | null;
  totalRepayable: number;
  termMonths: number;
  currency: string;
  nextPaymentDate: string | null;
  disbursedAt: string | null;
  maturityDate: string | null;
  progressPercentage: number;
};

export type LoanDashboardSummary = {
  totalLoanBalance: number;
  activeLoans: number;
  averageInterestRate: number;
  nextPaymentAmount: number | null;
  nextPaymentDate: string | null;
  currency: string;
};

export type LoanDetails = LoanSummary & {
  applicationId: string;
  disbursementAccountId: string;
  firstPaymentDate: string | null;
  closedAt: string | null;
  defaultedAt: string | null;
  metadata: Prisma.JsonValue | null;
  createdAt: string;
  updatedAt: string;
};

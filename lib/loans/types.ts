import type {
  LoanApplicationStatus,
  LoanStatus,
  LoanType,
  Prisma,
} from "@prisma/client";

export const loanApplicationListSelect = {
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
  loan: {
    select: {
      id: true,
      publicId: true,
      loanNumber: true,
      status: true,
    },
  },
} satisfies Prisma.LoanApplicationSelect;

export type LoanApplicationRecord =
  Prisma.LoanApplicationGetPayload<{
    select: typeof loanApplicationListSelect;
  }>;

export const loanListSelect = {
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
  createdAt: true,
  updatedAt: true,
  installments: {
    orderBy: { installmentNumber: "asc" },
    select: {
      id: true,
      installmentNumber: true,
      dueDate: true,
      principalDue: true,
      interestDue: true,
      feeDue: true,
      totalDue: true,
      amountPaid: true,
      status: true,
      paidAt: true,
    },
  },
} satisfies Prisma.LoanSelect;

export type LoanRecord = Prisma.LoanGetPayload<{
  select: typeof loanListSelect;
}>;

export type CreateLoanApplicationInput = {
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
  termsAccepted: boolean;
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
  typeLabel: string;
  status: LoanApplicationStatus;
  statusLabel: string;
  requestedAmount: number;
  currency: string;
  requestedTermMonths: number;
  purpose: string | null;
  employmentStatus: string | null;
  employerName: string | null;
  monthlyIncome: number | null;
  monthlyExpenses: number | null;
  existingDebt: number | null;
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
  loan: {
    id: string;
    publicId: string;
    loanNumber: string;
    status: LoanStatus;
  } | null;
};

export type LoanView = {
  id: string;
  publicId: string;
  loanNumber: string;
  type: LoanType;
  typeLabel: string;
  status: LoanStatus;
  statusLabel: string;
  principalAmount: number;
  outstandingPrincipal: number;
  currency: string;
  annualInterestRate: number;
  annualPercentageRate: number | null;
  termMonths: number;
  installmentAmount: number;
  totalRepayable: number;
  nextPaymentDate: string | null;
  progressPercentage: number;
  createdAt: string;
  updatedAt: string;
};

export type LoanSummaryView = {
  totalLoanBalance: number;
  activeLoans: number;
  averageInterestRate: number;
  nextPaymentAmount: number | null;
  nextPaymentDate: string | null;
  currency: string;
};

export type LoanListResult = {
  loans: LoanView[];
  applications: LoanApplicationView[];
  summary: LoanSummaryView;
};

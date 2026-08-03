import type {
  LoanInstallmentStatus,
  Prisma,
} from "@prisma/client";

export const loanInstallmentCoreSelect = {
  id: true,
  loanId: true,
  installmentNumber: true,
  dueDate: true,
  principalDue: true,
  interestDue: true,
  feeDue: true,
  totalDue: true,
  amountPaid: true,
  status: true,
  paidAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.LoanInstallmentSelect;

export type LoanInstallmentRecord =
  Prisma.LoanInstallmentGetPayload<{
    select: typeof loanInstallmentCoreSelect;
  }>;

export type LoanScheduleItem = {
  id: string;
  loanId: string;
  installmentNumber: number;
  dueDate: string;
  principalDue: number;
  interestDue: number;
  feeDue: number;
  totalDue: number;
  amountPaid: number;
  remainingAmount: number;
  status: LoanInstallmentStatus;
  paidAt: string | null;
};

export type GeneratedLoanScheduleItem = {
  installmentNumber: number;
  dueDate: Date;
  principalDue: number;
  interestDue: number;
  feeDue: number;
  totalDue: number;
};

export type LoanScheduleSummary = {
  loanId: string;
  installmentCount: number;
  paidInstallments: number;
  overdueInstallments: number;
  totalScheduled: number;
  totalPaid: number;
  remainingScheduled: number;
  nextInstallment: LoanScheduleItem | null;
};

export type LoanScheduleResponse = {
  success: boolean;
  installments: LoanScheduleItem[];
  summary: LoanScheduleSummary;
};

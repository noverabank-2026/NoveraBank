import type {
  Prisma,
} from "@prisma/client";

export const loanPaymentCoreSelect = {
  id: true,
  loanId: true,
  installmentId: true,
  transactionId: true,
  amount: true,
  currency: true,
  principalAmount: true,
  interestAmount: true,
  feeAmount: true,
  paidAt: true,
} satisfies Prisma.LoanPaymentSelect;

export type LoanPaymentRecord =
  Prisma.LoanPaymentGetPayload<{
    select: typeof loanPaymentCoreSelect;
  }>;

export type LoanPaymentInput = {
  loanId: string;
  accountId: string;
  amount: number;
  idempotencyKey: string;
};

export type LoanPaymentView = {
  id: string;
  loanId: string;
  installmentId: string | null;
  transactionId: string;
  amount: number;
  currency: string;
  principalAmount: number;
  interestAmount: number;
  feeAmount: number;
  paidAt: string;
};

export type LoanPaymentResponse = {
  success: boolean;
  payment?: LoanPaymentView;
  message?: string;
  code?: string;
};

export type LoanPaymentHistoryResponse = {
  success: boolean;
  payments: LoanPaymentView[];
  message?: string;
  code?: string;
};
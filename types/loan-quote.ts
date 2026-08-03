import type {
  LoanType,
} from "@prisma/client";

export type LoanQuoteInput = {
  type: LoanType;
  amount: number;
  termMonths: number;
  currency: string;
  monthlyIncome?: number;
  monthlyExpenses?: number;
  existingDebt?: number;
};

export type LoanAffordabilityLevel =
  | "STRONG"
  | "MODERATE"
  | "LIMITED";

export type LoanAffordabilityView = {
  disposableIncome: number;
  debtToIncomeRatio: number;
  paymentToIncomeRatio: number;
  affordabilityScore: number;
  level: LoanAffordabilityLevel;
  affordable: boolean;
};

export type LoanQuote = {
  type: LoanType;
  currency: string;
  amount: number;
  termMonths: number;
  annualInterestRate: number;
  monthlyPayment: number;
  totalInterest: number;
  totalRepayment: number;
  balanceRequirement: number;
  balanceRequirementInformationalOnly: true;
  affordability: LoanAffordabilityView;
};

export type LoanQuoteResponse = {
  success: boolean;
  quote?: LoanQuote;
  message?: string;
  code?: string;
};

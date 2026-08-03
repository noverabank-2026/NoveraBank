import type { LoanType } from "@prisma/client";

import {
  calculateLoanAffordability,
} from "@/lib/loans/affordability";
import {
  calculateLoanPayment,
} from "@/lib/loans/calculator";
import {
  getIndicativeInterestRate,
} from "@/lib/loans/interest";
import {
  calculateIndicativeBalanceRequirement,
} from "@/lib/loans/service";

export type LoanQuoteInput = {
  type: LoanType;
  amount: number;
  termMonths: number;
  currency: string;
  monthlyIncome?: number;
  monthlyExpenses?: number;
  existingDebt?: number;
};

export function createIndicativeLoanQuote(
  input: LoanQuoteInput,
) {
  const preliminaryRate =
    getIndicativeInterestRate({
      type: input.type,
      termMonths: input.termMonths,
    });

  const preliminaryCalculation =
    calculateLoanPayment({
      principal: input.amount,
      annualInterestRate:
        preliminaryRate,
      termMonths: input.termMonths,
    });

  const affordability =
    calculateLoanAffordability({
      monthlyIncome:
        input.monthlyIncome ?? 0,
      monthlyExpenses:
        input.monthlyExpenses ?? 0,
      existingDebt:
        input.existingDebt ?? 0,
      estimatedMonthlyPayment:
        preliminaryCalculation.monthlyPayment,
    });

  const interestRate =
    getIndicativeInterestRate({
      type: input.type,
      termMonths: input.termMonths,
      affordabilityScore:
        affordability.affordabilityScore,
    });

  const calculation = calculateLoanPayment({
    principal: input.amount,
    annualInterestRate: interestRate,
    termMonths: input.termMonths,
  });

  return {
    type: input.type,
    currency:
      input.currency.trim().toUpperCase(),
    amount: input.amount,
    termMonths: input.termMonths,
    annualInterestRate: interestRate,
    monthlyPayment:
      calculation.monthlyPayment,
    totalInterest:
      calculation.totalInterest,
    totalRepayment:
      calculation.totalRepayment,
    balanceRequirement:
      calculateIndicativeBalanceRequirement(
        input.amount,
      ),
    balanceRequirementInformationalOnly:
      true,
    affordability,
  };
}

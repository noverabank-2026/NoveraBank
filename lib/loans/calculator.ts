import {
  annualRateToMonthlyRate,
} from "@/lib/loans/interest";

export type LoanCalculationInput = {
  principal: number;
  annualInterestRate: number;
  termMonths: number;
};

export type LoanCalculationResult = {
  monthlyPayment: number;
  totalRepayment: number;
  totalInterest: number;
};

export function calculateLoanPayment({
  principal,
  annualInterestRate,
  termMonths,
}: LoanCalculationInput): LoanCalculationResult {
  if (
    principal <= 0 ||
    annualInterestRate < 0 ||
    termMonths <= 0
  ) {
    return {
      monthlyPayment: 0,
      totalRepayment: 0,
      totalInterest: 0,
    };
  }

  const monthlyRate =
    annualRateToMonthlyRate(
      annualInterestRate,
    );

  const monthlyPayment =
    monthlyRate === 0
      ? principal / termMonths
      : (principal *
          monthlyRate *
          Math.pow(1 + monthlyRate, termMonths)) /
        (Math.pow(1 + monthlyRate, termMonths) -
          1);

  const totalRepayment =
    monthlyPayment * termMonths;

  return {
    monthlyPayment: Number(
      monthlyPayment.toFixed(2),
    ),
    totalRepayment: Number(
      totalRepayment.toFixed(2),
    ),
    totalInterest: Number(
      (
        totalRepayment - principal
      ).toFixed(2),
    ),
  };
}

export type LoanAffordabilityInput = {
  monthlyIncome: number;
  monthlyExpenses: number;
  existingDebt?: number;
  estimatedMonthlyPayment: number;
};

export type LoanAffordabilityResult = {
  disposableIncome: number;
  debtToIncomeRatio: number;
  paymentToIncomeRatio: number;
  affordabilityScore: number;
  level: "STRONG" | "MODERATE" | "LIMITED";
  affordable: boolean;
};

function percentage(
  numerator: number,
  denominator: number,
): number {
  if (denominator <= 0) {
    return 100;
  }

  return Number(
    ((numerator / denominator) * 100).toFixed(2),
  );
}

export function calculateLoanAffordability({
  monthlyIncome,
  monthlyExpenses,
  existingDebt = 0,
  estimatedMonthlyPayment,
}: LoanAffordabilityInput): LoanAffordabilityResult {
  const normalizedIncome =
    Math.max(0, monthlyIncome);
  const normalizedExpenses =
    Math.max(0, monthlyExpenses);
  const normalizedDebt =
    Math.max(0, existingDebt);
  const normalizedPayment =
    Math.max(0, estimatedMonthlyPayment);

  const disposableIncome = Number(
    (
      normalizedIncome -
      normalizedExpenses -
      normalizedDebt
    ).toFixed(2),
  );

  const debtToIncomeRatio = percentage(
    normalizedExpenses +
      normalizedDebt +
      normalizedPayment,
    normalizedIncome,
  );

  const paymentToIncomeRatio = percentage(
    normalizedPayment,
    normalizedIncome,
  );

  let affordabilityScore = 100;

  affordabilityScore -= Math.max(
    0,
    debtToIncomeRatio - 30,
  );
  affordabilityScore -= Math.max(
    0,
    paymentToIncomeRatio - 20,
  );

  if (disposableIncome < normalizedPayment) {
    affordabilityScore -= 30;
  }

  affordabilityScore = Math.max(
    0,
    Math.min(100, Math.round(affordabilityScore)),
  );

  const level =
    affordabilityScore >= 70
      ? "STRONG"
      : affordabilityScore >= 45
        ? "MODERATE"
        : "LIMITED";

  return {
    disposableIncome,
    debtToIncomeRatio,
    paymentToIncomeRatio,
    affordabilityScore,
    level,
    affordable:
      disposableIncome >= normalizedPayment &&
      debtToIncomeRatio <= 60,
  };
}

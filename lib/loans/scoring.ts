export type LoanScoringInput = {
  affordabilityScore: number;
  creditScore?: number | null;
  existingDebt?: number | null;
  monthlyIncome?: number | null;
  kycVerified: boolean;
};

export type LoanRiskLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH";

export type LoanRiskRecommendation =
  | "PROCEED"
  | "MANUAL_REVIEW"
  | "DECLINE";

export type LoanScoringResult = {
  score: number;
  riskLevel: LoanRiskLevel;
  recommendation: LoanRiskRecommendation;
};

function normalizeNonNegativeNumber(
  value: number | null | undefined,
): number {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return 0;
  }

  return Math.max(0, value);
}

function normalizeScore(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(
    0,
    Math.min(100, Math.round(value)),
  );
}

export function calculateLoanRiskScore({
  affordabilityScore,
  creditScore,
  existingDebt,
  monthlyIncome,
  kycVerified,
}: LoanScoringInput): LoanScoringResult {
  const normalizedAffordabilityScore =
    normalizeScore(affordabilityScore);

  const normalizedExistingDebt =
    normalizeNonNegativeNumber(
      existingDebt,
    );

  const normalizedMonthlyIncome =
    normalizeNonNegativeNumber(
      monthlyIncome,
    );

  let score =
    100 - normalizedAffordabilityScore;

  if (
    creditScore !== null &&
    creditScore !== undefined &&
    Number.isFinite(creditScore)
  ) {
    if (creditScore < 500) {
      score += 35;
    } else if (creditScore < 650) {
      score += 15;
    } else if (creditScore >= 750) {
      score -= 10;
    }
  }

  if (
    normalizedMonthlyIncome > 0 &&
    normalizedExistingDebt /
      normalizedMonthlyIncome >
      0.5
  ) {
    score += 20;
  }

  if (!kycVerified) {
    score += 10;
  }

  const normalizedRiskScore =
    normalizeScore(score);

  let riskLevel: LoanRiskLevel;

  if (normalizedRiskScore <= 30) {
    riskLevel = "LOW";
  } else if (normalizedRiskScore <= 65) {
    riskLevel = "MEDIUM";
  } else {
    riskLevel = "HIGH";
  }

  let recommendation: LoanRiskRecommendation;

  if (normalizedRiskScore <= 30) {
    recommendation = "PROCEED";
  } else if (normalizedRiskScore <= 70) {
    recommendation = "MANUAL_REVIEW";
  } else {
    recommendation = "DECLINE";
  }

  return {
    score: normalizedRiskScore,
    riskLevel,
    recommendation,
  };
}
import type {
  WithdrawSecurityAssessment,
  WithdrawSecurityContext,
} from "@/lib/withdraw/types";

const INITIAL_RISK_SCORE = 5;
const MANUAL_REVIEW_THRESHOLD = 45;
const BLOCK_THRESHOLD = 80;
const MAXIMUM_RISK_SCORE = 100;

function normalizeAmount(
  value: string,
): number {
  const amount = Number(value);

  if (
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return 0;
  }

  return amount;
}

function normalizeCurrency(
  value: string,
): string {
  return value
    .trim()
    .toUpperCase();
}

export async function assessWithdrawalSecurity(
  context: WithdrawSecurityContext,
): Promise<WithdrawSecurityAssessment> {
  const reasons: string[] = [];

  let riskScore =
    INITIAL_RISK_SCORE;

  const amount =
    normalizeAmount(
      context.amount,
    );

  const currency =
    normalizeCurrency(
      context.currency,
    );

  if (amount <= 0) {
    riskScore += 75;

    reasons.push(
      "Invalid withdrawal amount.",
    );
  }

  if (
    !/^[A-Z]{3}$/.test(currency)
  ) {
    riskScore += 25;

    reasons.push(
      "Invalid withdrawal currency.",
    );
  }

  if (amount >= 5_000) {
    riskScore += 30;

    reasons.push(
      "Large withdrawal amount.",
    );
  }

  if (amount >= 10_000) {
    riskScore += 30;

    reasons.push(
      "Maximum-range withdrawal amount.",
    );
  }

  if (
    !context.userId.trim()
  ) {
    riskScore += 50;

    reasons.push(
      "Missing customer identifier.",
    );
  }

  if (
    !context.accountId.trim()
  ) {
    riskScore += 50;

    reasons.push(
      "Missing source account identifier.",
    );
  }

  if (
    !context.ipAddress?.trim()
  ) {
    riskScore += 10;

    reasons.push(
      "Missing request IP address.",
    );
  }

  if (
    !context.userAgent?.trim()
  ) {
    riskScore += 10;

    reasons.push(
      "Missing user-agent information.",
    );
  }

  riskScore = Math.min(
    MAXIMUM_RISK_SCORE,
    Math.max(0, riskScore),
  );

  return {
    allowed:
      riskScore <
      BLOCK_THRESHOLD,

    riskScore,

    requiresManualReview:
      riskScore >=
        MANUAL_REVIEW_THRESHOLD &&
      riskScore <
        BLOCK_THRESHOLD,

    reasons,
  };
}
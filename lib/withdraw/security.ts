import type {
  WithdrawSecurityAssessment,
  WithdrawSecurityContext,
} from "@/lib/withdraw/types";

export async function assessWithdrawalSecurity(
  context: WithdrawSecurityContext,
): Promise<WithdrawSecurityAssessment> {
  const reasons: string[] = [];
  let riskScore = 5;

  const amount = Number(context.amount);

  if (amount >= 5_000) {
    riskScore += 30;
    reasons.push("Large withdrawal amount.");
  }

  if (amount >= 10_000) {
    riskScore += 30;
    reasons.push("Maximum-range withdrawal amount.");
  }

  if (!context.ipAddress) {
    riskScore += 10;
    reasons.push("Missing request IP address.");
  }

  if (!context.userAgent) {
    riskScore += 10;
    reasons.push("Missing user-agent information.");
  }

  riskScore = Math.min(100, riskScore);

  return {
    allowed: riskScore < 80,
    riskScore,
    requiresManualReview: riskScore >= 45,
    reasons,
  };
}

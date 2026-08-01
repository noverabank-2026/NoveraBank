import {
  AccountStatus,
  KycStatus,
  RiskLevel,
} from "@prisma/client";

import type {
  WithdrawEligibilityContext,
  WithdrawEligibilityResult,
} from "@/lib/withdraw/types";

export function evaluateWithdrawalEligibility(
  context: WithdrawEligibilityContext,
): WithdrawEligibilityResult {
  const reasons: string[] = [];
  const amount = Number(context.amount);
  const totalAvailable = Number(context.availableBalance);

  if (context.accountOwnerId !== context.userId) {
    reasons.push("The selected account does not belong to the customer.");
  }

  if (context.accountStatus !== AccountStatus.ACTIVE) {
    reasons.push("The selected account is not active.");
  }

  if (context.kycStatus !== KycStatus.VERIFIED) {
    reasons.push("Identity verification must be approved.");
  }

  if (!context.method.enabled) {
    reasons.push("The selected withdrawal method is unavailable.");
  }

  if (
    context.method.currency &&
    context.method.currency !== context.accountCurrency
  ) {
    reasons.push(
      "The withdrawal method does not support this account currency.",
    );
  }

  if (
    context.method.country &&
    context.method.country !== context.accountCountryCode
  ) {
    reasons.push(
      "The withdrawal method is unavailable in this country.",
    );
  }

  if (amount < Number(context.method.minimumAmount)) {
    reasons.push("The amount is below the method minimum.");
  }

  if (
    context.method.maximumAmount &&
    amount > Number(context.method.maximumAmount)
  ) {
    reasons.push("The amount exceeds the method maximum.");
  }

  if (amount > totalAvailable) {
    reasons.push("The account balance is insufficient.");
  }

  const requiresManualReview =
    context.riskLevel === RiskLevel.HIGH ||
    context.riskLevel === RiskLevel.CRITICAL ||
    amount >= 5_000;

  return {
    eligible: reasons.length === 0,
    reasons,
    requiresManualReview,
  };
}

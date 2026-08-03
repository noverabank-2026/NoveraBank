import {
  AccountStatus,
  KycStatus,
} from "@prisma/client";

import type {
  WithdrawEligibilityContext,
  WithdrawEligibilityResult,
} from "@/lib/withdraw/types";

function decimal(value: string): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

export function evaluateWithdrawalEligibility(
  context: WithdrawEligibilityContext,
): WithdrawEligibilityResult {
  const reasons: string[] = [];
  let requiresManualReview = false;

  const amount = decimal(context.amount);
  const availableBalance = decimal(
    context.availableBalance,
  );

  if (context.accountOwnerId !== context.userId) {
    reasons.push(
      "The selected account does not belong to the customer.",
    );
  }

  if (context.accountStatus !== AccountStatus.ACTIVE) {
    reasons.push(
      "The selected account is not active.",
    );
  }

  if (!context.method.enabled) {
    reasons.push(
      "The selected withdrawal method is unavailable.",
    );
  }

  if (
    context.method.currency &&
    context.method.currency !==
      context.accountCurrency
  ) {
    reasons.push(
      "The withdrawal method does not support this account currency.",
    );
  }

  if (
    context.method.country &&
    context.method.country !==
      context.accountCountryCode
  ) {
    reasons.push(
      "The withdrawal method is not available for this account country.",
    );
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    reasons.push(
      "Enter a valid withdrawal amount.",
    );
  }

  if (
    amount <
    decimal(context.method.minimumAmount)
  ) {
    reasons.push(
      `The minimum withdrawal amount is ${context.method.minimumAmount} ${context.accountCurrency}.`,
    );
  }

  if (
    context.method.maximumAmount &&
    amount >
      decimal(context.method.maximumAmount)
  ) {
    reasons.push(
      `The maximum withdrawal amount is ${context.method.maximumAmount} ${context.accountCurrency}.`,
    );
  }

  if (amount > availableBalance) {
    reasons.push(
      "The withdrawal amount exceeds the available balance.",
    );
  }

  if (
    amount >
    decimal(context.limits.perTransaction)
  ) {
    reasons.push(
      "The withdrawal exceeds the per-transaction limit.",
    );
  }

  if (
    amount >
    decimal(context.limits.dailyRemaining)
  ) {
    reasons.push(
      "The withdrawal exceeds the remaining daily limit.",
    );
  }

  if (
    amount >
    decimal(context.limits.monthlyRemaining)
  ) {
    reasons.push(
      "The withdrawal exceeds the remaining monthly limit.",
    );
  }

  if (
    context.kycStatus !== null &&
    context.kycStatus !== KycStatus.VERIFIED
  ) {
    reasons.push(
      "Identity verification must be completed before withdrawing funds.",
    );
  }

  const riskLevel = String(
    context.riskLevel ?? "",
  ).toUpperCase();

  if (
    riskLevel === "HIGH" ||
    riskLevel === "CRITICAL"
  ) {
    requiresManualReview = true;
  }

  if (context.destination) {
    if (!context.destination.isActive) {
      reasons.push(
        "The selected withdrawal destination is inactive.",
      );
    }

    if (
      context.destination.methodType !==
      context.method.type
    ) {
      reasons.push(
        "The selected destination does not match the withdrawal method.",
      );
    }

    if (
      context.destination.currency !==
      context.accountCurrency
    ) {
      reasons.push(
        "The selected destination does not support this currency.",
      );
    }

    if (
      context.destination.countryCode !==
      context.accountCountryCode
    ) {
      reasons.push(
        "The selected destination does not match the account country.",
      );
    }

    if (!context.destination.isVerified) {
      requiresManualReview = true;
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    requiresManualReview,
  };
}

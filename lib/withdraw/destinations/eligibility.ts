import type {
  WithdrawalMethodType,
} from "@prisma/client";

import type {
  DestinationEligibilityResult,
  WithdrawalDestinationRecord,
} from "@/lib/withdraw/destinations/types";

export function evaluateDestinationEligibility({
  destination,
  methodType,
  countryCode,
  currency,
}: {
  destination: WithdrawalDestinationRecord;
  methodType: WithdrawalMethodType;
  countryCode: string;
  currency: string;
}): DestinationEligibilityResult {
  const reasons: string[] = [];

  if (!destination.isActive) {
    reasons.push("The destination is inactive.");
  }

  if (destination.deletedAt) {
    reasons.push("The destination has been removed.");
  }

  if (destination.methodType !== methodType) {
    reasons.push(
      "The destination does not match the selected withdrawal method.",
    );
  }

  if (
    destination.currency.trim().toUpperCase() !==
    currency.trim().toUpperCase()
  ) {
    reasons.push(
      "The destination currency does not match the withdrawal currency.",
    );
  }

  if (
    destination.countryCode.trim().toUpperCase() !==
    countryCode.trim().toUpperCase()
  ) {
    reasons.push(
      "The destination country does not match the selected account.",
    );
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

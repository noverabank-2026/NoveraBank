import type { LoanType } from "@prisma/client";

import {
  LOAN_DEFAULT_INTEREST_RATES,
} from "@/lib/loans/constants";

export function getIndicativeInterestRate({
  type,
  termMonths,
  affordabilityScore,
}: {
  type: LoanType;
  termMonths: number;
  affordabilityScore?: number;
}): number {
  let rate =
    LOAN_DEFAULT_INTEREST_RATES[type];

  if (termMonths > 60) {
    rate += 0.75;
  } else if (termMonths > 36) {
    rate += 0.35;
  }

  if (
    affordabilityScore !== undefined &&
    affordabilityScore < 45
  ) {
    rate += 2;
  } else if (
    affordabilityScore !== undefined &&
    affordabilityScore < 70
  ) {
    rate += 0.75;
  }

  return Number(rate.toFixed(4));
}

export function annualRateToMonthlyRate(
  annualRate: number,
): number {
  return annualRate / 100 / 12;
}

export function calculateSimpleInterest({
  principal,
  annualRate,
  termMonths,
}: {
  principal: number;
  annualRate: number;
  termMonths: number;
}): number {
  return Number(
    (
      principal *
      (annualRate / 100) *
      (termMonths / 12)
    ).toFixed(2),
  );
}

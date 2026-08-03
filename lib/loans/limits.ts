import type { LoanType } from "@prisma/client";

import {
  LOAN_ALLOWED_TERMS_BY_TYPE,
  LOAN_AMOUNT_LIMITS,
} from "@/lib/loans/constants";

export function getLoanAmountLimits(
  type: LoanType,
) {
  return LOAN_AMOUNT_LIMITS[type];
}

export function getLoanTermOptions(
  type: LoanType,
): readonly number[] {
  return LOAN_ALLOWED_TERMS_BY_TYPE[type];
}

export function validateLoanLimits({
  type,
  amount,
  termMonths,
}: {
  type: LoanType;
  amount: number;
  termMonths: number;
}) {
  const amountLimits =
    getLoanAmountLimits(type);
  const termOptions =
    getLoanTermOptions(type);

  const errors: string[] = [];

  if (
    amount < amountLimits.minimum ||
    amount > amountLimits.maximum
  ) {
    errors.push(
      "The requested amount is outside the supported range.",
    );
  }

  if (!termOptions.includes(termMonths)) {
    errors.push(
      "The selected loan term is not supported.",
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    amountLimits,
    termOptions,
  };
}

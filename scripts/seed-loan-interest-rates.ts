import {
  LoanType,
} from "@prisma/client";

import {
  LOAN_DEFAULT_INTEREST_RATES,
} from "../lib/loans/constants";

const SUPPORTED_LOAN_TYPES: readonly LoanType[] =
  [
    LoanType.PERSONAL,
    LoanType.HOME,
    LoanType.AUTO,
    LoanType.BUSINESS,
    LoanType.CREDIT_LINE,
  ];

function validateInterestRate(
  type: LoanType,
  rate: number,
): void {
  if (!Number.isFinite(rate)) {
    throw new Error(
      `The interest rate for ${type} must be a finite number.`,
    );
  }

  if (rate < 0 || rate > 100) {
    throw new Error(
      `The interest rate for ${type} must be between 0 and 100.`,
    );
  }
}

async function main(): Promise<void> {
  /*
   * The current Prisma schema does not contain a loan-rate
   * configuration model. Indicative rates are maintained in
   * lib/loans/constants.ts and are copied into an application
   * or loan only when the existing Prisma models require them.
   *
   * This script validates the configured rates without writing
   * invented tables or fields to the database.
   */

  console.log("");
  console.log(
    "Novera Bank — Loan interest-rate configuration",
  );
  console.log(
    "===============================================",
  );

  for (const type of SUPPORTED_LOAN_TYPES) {
    const rate =
      LOAN_DEFAULT_INTEREST_RATES[type];

    validateInterestRate(type, rate);

    console.log(
      `- ${type}: ${rate.toFixed(2)}% indicative annual rate`,
    );
  }

  console.log("");
  console.log(
    `${SUPPORTED_LOAN_TYPES.length} interest-rate configurations validated successfully.`,
  );
  console.log(
    "No database rows were created because the current Prisma schema does not contain a loan interest-rate model.",
  );
  console.log("");
}

void main().catch((error: unknown) => {
  console.error("");
  console.error(
    "Unable to validate the loan interest-rate configuration.",
  );
  console.error(
    error instanceof Error
      ? error.message
      : error,
  );
  process.exitCode = 1;
});

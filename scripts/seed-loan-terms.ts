import {
  LoanType,
} from "@prisma/client";

import {
  LOAN_ALLOWED_TERMS_BY_TYPE,
} from "../lib/loans/constants";

const SUPPORTED_LOAN_TYPES: readonly LoanType[] =
  [
    LoanType.PERSONAL,
    LoanType.HOME,
    LoanType.AUTO,
    LoanType.BUSINESS,
    LoanType.CREDIT_LINE,
  ];

function validateTerms(
  type: LoanType,
  terms: readonly number[],
): void {
  if (terms.length === 0) {
    throw new Error(
      `At least one term must be configured for ${type}.`,
    );
  }

  const uniqueTerms = new Set(terms);

  if (uniqueTerms.size !== terms.length) {
    throw new Error(
      `Duplicate loan terms were found for ${type}.`,
    );
  }

  for (const term of terms) {
    if (
      !Number.isSafeInteger(term) ||
      term <= 0
    ) {
      throw new Error(
        `Invalid loan term ${term} for ${type}.`,
      );
    }
  }

  for (
    let index = 1;
    index < terms.length;
    index += 1
  ) {
    if (terms[index] <= terms[index - 1]) {
      throw new Error(
        `Loan terms for ${type} must be sorted in ascending order.`,
      );
    }
  }
}

async function main(): Promise<void> {
  /*
   * The current Prisma schema has no LoanTerm model.
   * Terms are configured in lib/loans/constants.ts.
   * This script validates that configuration only.
   */

  console.log("");
  console.log(
    "Novera Bank — Loan term configuration",
  );
  console.log(
    "=====================================",
  );

  for (const type of SUPPORTED_LOAN_TYPES) {
    const terms =
      LOAN_ALLOWED_TERMS_BY_TYPE[type];

    validateTerms(type, terms);

    console.log(
      `- ${type}: ${terms.join(", ")} months`,
    );
  }

  console.log("");
  console.log(
    `${SUPPORTED_LOAN_TYPES.length} loan-term configurations validated successfully.`,
  );
  console.log(
    "No database rows were created because the current Prisma schema does not contain a LoanTerm model.",
  );
  console.log("");
}

void main().catch((error: unknown) => {
  console.error("");
  console.error(
    "Unable to validate the loan term configuration.",
  );
  console.error(
    error instanceof Error
      ? error.message
      : error,
  );
  process.exitCode = 1;
});

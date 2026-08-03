import {
  LoanType,
} from "@prisma/client";

import {
  businessLoanProduct,
} from "../lib/loans/products/business";
import {
  carLoanProduct,
} from "../lib/loans/products/car";
import {
  homeLoanProduct,
} from "../lib/loans/products/home";
import {
  personalLoanProduct,
  type LoanProductDefinition,
} from "../lib/loans/products/personal";

const LOAN_PRODUCTS: readonly LoanProductDefinition[] = [
  personalLoanProduct,
  homeLoanProduct,
  carLoanProduct,
  businessLoanProduct,
];

function validateUniqueValues(
  values: readonly string[],
  label: string,
): void {
  const uniqueValues = new Set(values);

  if (uniqueValues.size !== values.length) {
    throw new Error(
      `Duplicate ${label} values were found in the loan product configuration.`,
    );
  }
}

function validateLoanProduct(
  product: LoanProductDefinition,
): void {
  if (!product.enabled) {
    return;
  }

  if (!product.slug.trim()) {
    throw new Error(
      `Loan product ${product.code} must have a slug.`,
    );
  }

  if (!product.name.trim()) {
    throw new Error(
      `Loan product ${product.code} must have a name.`,
    );
  }

  if (
    product.minimumAmount <= 0 ||
    product.maximumAmount <= 0 ||
    product.minimumAmount >
      product.maximumAmount
  ) {
    throw new Error(
      `Loan product ${product.code} has invalid amount limits.`,
    );
  }

  if (product.availableTerms.length === 0) {
    throw new Error(
      `Loan product ${product.code} must have at least one term.`,
    );
  }

  if (
    product.availableTerms.some(
      (term) =>
        !Number.isSafeInteger(term) ||
        term <= 0,
    )
  ) {
    throw new Error(
      `Loan product ${product.code} contains an invalid term.`,
    );
  }

  if (
    product.supportedCurrencies.length === 0
  ) {
    throw new Error(
      `Loan product ${product.code} must support at least one currency.`,
    );
  }

  if (
    product.indicativeInterestRate < 0 ||
    !Number.isFinite(
      product.indicativeInterestRate,
    )
  ) {
    throw new Error(
      `Loan product ${product.code} has an invalid interest rate.`,
    );
  }

  if (
    product.balanceRequirementRate !==
    0.1
  ) {
    throw new Error(
      `Loan product ${product.code} must use the configured 10% informational balance requirement.`,
    );
  }

  if (
    !product.balanceRequirementInformationalOnly
  ) {
    throw new Error(
      `Loan product ${product.code} must keep the balance requirement informational only.`,
    );
  }
}

async function main(): Promise<void> {
  /*
   * The current Prisma schema has no LoanProduct model.
   * Loan products are therefore configured in code under
   * lib/loans/products and are not inserted into PostgreSQL.
   *
   * This script validates that configuration and provides a
   * production-safe command that can be run during setup.
   */

  validateUniqueValues(
    LOAN_PRODUCTS.map(
      (product) => product.code,
    ),
    "loan product code",
  );

  validateUniqueValues(
    LOAN_PRODUCTS.map(
      (product) => product.slug,
    ),
    "loan product slug",
  );

  validateUniqueValues(
    LOAN_PRODUCTS.map((product) =>
      String(product.displayOrder),
    ),
    "display order",
  );

  for (const product of LOAN_PRODUCTS) {
    validateLoanProduct(product);
  }

  const expectedTypes = new Set<LoanType>([
    LoanType.PERSONAL,
    LoanType.HOME,
    LoanType.AUTO,
    LoanType.BUSINESS,
  ]);

  for (const expectedType of expectedTypes) {
    if (
      !LOAN_PRODUCTS.some(
        (product) =>
          product.code === expectedType,
      )
    ) {
      throw new Error(
        `Missing loan product configuration for ${expectedType}.`,
      );
    }
  }

  console.log("");
  console.log(
    "Novera Bank — Loan product configuration",
  );
  console.log(
    "========================================",
  );

  for (
    const product of [...LOAN_PRODUCTS].sort(
      (left, right) =>
        left.displayOrder -
        right.displayOrder,
    )
  ) {
    console.log(
      [
        `- ${product.name}`,
        `type=${product.code}`,
        `amount=${product.minimumAmount}-${product.maximumAmount}`,
        `rate=${product.indicativeInterestRate}%`,
        `terms=${product.availableTerms.join(",")}`,
        `enabled=${product.enabled ? "yes" : "no"}`,
      ].join(" | "),
    );
  }

  console.log("");
  console.log(
    `${LOAN_PRODUCTS.length} loan products validated successfully.`,
  );
  console.log(
    "No database rows were created because the current Prisma schema does not contain a LoanProduct model.",
  );
  console.log("");
}

void main().catch((error: unknown) => {
  console.error("");
  console.error(
    "Unable to validate the loan product configuration.",
  );
  console.error(
    error instanceof Error
      ? error.message
      : error,
  );
  process.exitCode = 1;
});

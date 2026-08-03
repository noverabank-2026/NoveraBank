import {
  KycStatus,
  UserRole,
  UserStatus,
} from "@prisma/client";

import {
  getOrCreatePrimaryNoveraAccount,
} from "../lib/banking/account-provisioning";
import {
  NOVERA_DEFAULT_CURRENCY,
} from "../lib/banking/constants";
import {
  AccountProvisioningError,
} from "../lib/banking/types";
import { prisma } from "../lib/prisma";

type ProvisioningSummary = {
  scanned: number;
  eligible: number;
  created: number;
  reused: number;
  skipped: number;
  failed: number;
};

type ProvisioningFailure = {
  userId: string;
  email: string;
  code: string;
  message: string;
};

const EXCLUDED_CUSTOMER_STATUSES = [
  UserStatus.SUSPENDED,
  UserStatus.LOCKED,
  UserStatus.CLOSED,
  UserStatus.DECEASED,
] as const;

function getBooleanEnvironmentValue(
  name: string,
  fallback: boolean,
): boolean {
  const rawValue =
    process.env[name]?.trim().toLowerCase();

  if (!rawValue) {
    return fallback;
  }

  if (
    ["1", "true", "yes", "on"].includes(
      rawValue,
    )
  ) {
    return true;
  }

  if (
    ["0", "false", "no", "off"].includes(
      rawValue,
    )
  ) {
    return false;
  }

  throw new Error(
    `${name} must be one of: true, false, 1, 0, yes, no, on, off.`,
  );
}

function getPositiveIntegerEnvironmentValue(
  name: string,
  fallback: number,
): number {
  const rawValue = process.env[name]?.trim();

  if (!rawValue) {
    return fallback;
  }

  const parsedValue = Number.parseInt(
    rawValue,
    10,
  );

  if (
    !Number.isSafeInteger(parsedValue) ||
    parsedValue <= 0
  ) {
    throw new Error(
      `${name} must be a positive integer.`,
    );
  }

  return parsedValue;
}

function getCurrency(): string {
  const currency = (
    process.env.PROVISION_ACCOUNTS_CURRENCY?.trim() ||
    NOVERA_DEFAULT_CURRENCY
  ).toUpperCase();

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new Error(
      "PROVISION_ACCOUNTS_CURRENCY must contain exactly three letters.",
    );
  }

  return currency;
}

function maskEmail(email: string): string {
  const [localPart, domain] =
    email.split("@");

  if (!localPart || !domain) {
    return "***";
  }

  const visiblePrefix =
    localPart.slice(0, 2);

  return `${visiblePrefix}${"*".repeat(
    Math.max(3, localPart.length - 2),
  )}@${domain}`;
}

function printConfiguration({
  currency,
  requireVerifiedKyc,
  batchSize,
  includeInactiveCustomers,
}: {
  currency: string;
  requireVerifiedKyc: boolean;
  batchSize: number;
  includeInactiveCustomers: boolean;
}): void {
  console.log("");
  console.log(
    "Novera Bank — Existing Customer Account Provisioning",
  );
  console.log(
    "====================================================",
  );
  console.log(`Currency: ${currency}`);
  console.log(
    `Require verified KYC: ${
      requireVerifiedKyc ? "Yes" : "No"
    }`,
  );
  console.log(`Batch size: ${batchSize}`);
  console.log(
    `Include inactive customers: ${
      includeInactiveCustomers
        ? "Yes"
        : "No"
    }`,
  );
  console.log("");
}

function printSummary(
  summary: ProvisioningSummary,
  failures: ProvisioningFailure[],
): void {
  console.log("");
  console.log("Provisioning completed");
  console.log("======================");
  console.log(
    `Customers scanned: ${summary.scanned}`,
  );
  console.log(
    `Customers eligible: ${summary.eligible}`,
  );
  console.log(
    `Accounts created: ${summary.created}`,
  );
  console.log(
    `Existing accounts reused: ${summary.reused}`,
  );
  console.log(
    `Customers skipped: ${summary.skipped}`,
  );
  console.log(`Failures: ${summary.failed}`);

  if (failures.length === 0) {
    return;
  }

  console.log("");
  console.log("Failure report");
  console.log("==============");

  for (const failure of failures) {
    console.log(
      `- ${maskEmail(failure.email)} (${failure.userId}) ` +
        `[${failure.code}] ${failure.message}`,
    );
  }
}

async function provisionExistingCustomerAccounts(): Promise<void> {
  const currency = getCurrency();

  const requireVerifiedKyc =
    getBooleanEnvironmentValue(
      "PROVISION_ACCOUNTS_REQUIRE_VERIFIED_KYC",
      false,
    );

  const includeInactiveCustomers =
    getBooleanEnvironmentValue(
      "PROVISION_ACCOUNTS_INCLUDE_INACTIVE",
      false,
    );

  const batchSize =
    getPositiveIntegerEnvironmentValue(
      "PROVISION_ACCOUNTS_BATCH_SIZE",
      100,
    );

  printConfiguration({
    currency,
    requireVerifiedKyc,
    batchSize,
    includeInactiveCustomers,
  });

  const summary: ProvisioningSummary = {
    scanned: 0,
    eligible: 0,
    created: 0,
    reused: 0,
    skipped: 0,
    failed: 0,
  };

  const failures: ProvisioningFailure[] = [];

  let cursor: string | undefined;

  while (true) {
    const customers =
      await prisma.user.findMany({
        where: {
          role: UserRole.CUSTOMER,
          deletedAt: null,
          ...(includeInactiveCustomers
            ? {}
            : {
                status: {
                  notIn: [
                    ...EXCLUDED_CUSTOMER_STATUSES,
                  ],
                },
              }),
        },
        orderBy: {
          id: "asc",
        },
        take: batchSize,
        ...(cursor
          ? {
              cursor: {
                id: cursor,
              },
              skip: 1,
            }
          : {}),
        select: {
          id: true,
          email: true,
          status: true,
          deletedAt: true,
          kycCase: {
            select: {
              status: true,
            },
          },
        },
      });

    if (customers.length === 0) {
      break;
    }

    for (const customer of customers) {
      summary.scanned += 1;

      const maskedEmail =
        maskEmail(customer.email);

      if (customer.deletedAt) {
        summary.skipped += 1;
        console.log(
          `[SKIPPED] ${maskedEmail} — customer is deleted.`,
        );
        continue;
      }

      if (
        !includeInactiveCustomers &&
        EXCLUDED_CUSTOMER_STATUSES.includes(
          customer.status as
            (typeof EXCLUDED_CUSTOMER_STATUSES)[number],
        )
      ) {
        summary.skipped += 1;
        console.log(
          `[SKIPPED] ${maskedEmail} — customer status is ${customer.status}.`,
        );
        continue;
      }

      if (
        requireVerifiedKyc &&
        customer.kycCase?.status !==
          KycStatus.VERIFIED
      ) {
        summary.skipped += 1;
        console.log(
          `[SKIPPED] ${maskedEmail} — KYC is not verified.`,
        );
        continue;
      }

      summary.eligible += 1;

      try {
        const result =
          await getOrCreatePrimaryNoveraAccount({
            userId: customer.id,
            currency,
            displayName:
              "Novera Main Account",
            requireVerifiedKyc,
          });

        if (result.created) {
          summary.created += 1;
          console.log(
            `[CREATED] ${maskedEmail} — ${
              result.account.iban ??
              "IBAN pending"
            }`,
          );
        } else {
          summary.reused += 1;
          console.log(
            `[EXISTING] ${maskedEmail} — ${
              result.account.iban ??
              "IBAN pending"
            }`,
          );
        }
      } catch (error: unknown) {
        summary.failed += 1;

        if (
          error instanceof
          AccountProvisioningError
        ) {
          failures.push({
            userId: customer.id,
            email: customer.email,
            code: error.code,
            message: error.message,
          });

          console.error(
            `[FAILED] ${maskedEmail} — ${error.code}: ${error.message}`,
          );
          continue;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unknown provisioning error.";

        failures.push({
          userId: customer.id,
          email: customer.email,
          code: "UNEXPECTED_ERROR",
          message,
        });

        console.error(
          `[FAILED] ${maskedEmail} — UNEXPECTED_ERROR: ${message}`,
        );
      }
    }

    cursor = customers.at(-1)?.id;

    if (
      !cursor ||
      customers.length < batchSize
    ) {
      break;
    }
  }

  printSummary(summary, failures);

  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

async function main(): Promise<void> {
  try {
    await provisionExistingCustomerAccounts();
  } catch (error: unknown) {
    console.error("");
    console.error(
      "Unable to provision existing customer accounts.",
    );
    console.error(
      error instanceof Error
        ? error.message
        : String(error),
    );

    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();

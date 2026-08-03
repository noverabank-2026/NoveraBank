import {
  KycStatus,
  UserStatus,
} from "@prisma/client";

import {
  getDepositAccount,
} from "@/lib/deposits/queries";
import { prisma } from "@/lib/prisma";

export type DepositSecurityAssessment = {
  allowed: boolean;
  blockingReasons: string[];
  warnings: string[];
};

type AssessDepositSecurityInput = {
  userId: string;
  accountId: string;
};

function normalizeIdentifier(
  value: string,
): string {
  return value.trim();
}

function addUniqueMessage(
  messages: string[],
  message: string,
): void {
  if (!messages.includes(message)) {
    messages.push(message);
  }
}

function logSecurityAssessmentError({
  error,
  userId,
  accountId,
}: {
  error: unknown;
  userId: string;
  accountId: string;
}): void {
  console.error(
    "[DEPOSIT_SECURITY_ASSESSMENT_ERROR]",
    {
      userId,
      accountId,

      error:
        error instanceof Error
          ? {
              name: error.name,
              message: error.message,

              stack:
                process.env.NODE_ENV ===
                "development"
                  ? error.stack
                  : undefined,
            }
          : error,
    },
  );
}

/**
 * Checks whether the authenticated customer can create a deposit request.
 *
 * This function:
 * - does not create a deposit;
 * - does not modify the account balance;
 * - does not credit funds;
 * - only validates the customer and destination account.
 *
 * The account lookup is delegated to getDepositAccount(), which safely
 * distinguishes CUID identifiers from UUID public identifiers.
 */
export async function assessDepositSecurity({
  userId,
  accountId,
}: AssessDepositSecurityInput): Promise<DepositSecurityAssessment> {
  const normalizedUserId =
    normalizeIdentifier(
      userId,
    );

  const normalizedAccountId =
    normalizeIdentifier(
      accountId,
    );

  const blockingReasons: string[] =
    [];

  const warnings: string[] =
    [];

  if (!normalizedUserId) {
    addUniqueMessage(
      blockingReasons,
      "The authenticated customer identifier is missing.",
    );
  }

  if (!normalizedAccountId) {
    addUniqueMessage(
      blockingReasons,
      "The destination account identifier is missing.",
    );
  }

  if (
    blockingReasons.length > 0
  ) {
    return {
      allowed: false,
      blockingReasons,
      warnings,
    };
  }

  try {
    const [user, account] =
      await Promise.all([
        prisma.user.findUnique({
          where: {
            id:
              normalizedUserId,
          },

          select: {
            id: true,
            status: true,
            deletedAt: true,

            kycCase: {
              select: {
                status: true,
              },
            },
          },
        }),

        getDepositAccount({
          userId:
            normalizedUserId,

          accountId:
            normalizedAccountId,
        }),
      ]);

    if (
      !user ||
      user.deletedAt
    ) {
      addUniqueMessage(
        blockingReasons,
        "The customer account was not found.",
      );

      return {
        allowed: false,
        blockingReasons,
        warnings,
      };
    }

    const userCanCreateDeposit =
      user.status ===
        UserStatus.ACTIVE ||
      user.status ===
        UserStatus.PENDING_KYC;

    if (!userCanCreateDeposit) {
      addUniqueMessage(
        blockingReasons,
        "The customer account cannot create a deposit request.",
      );
    }

    if (
      user.kycCase?.status !==
      KycStatus.VERIFIED
    ) {
      addUniqueMessage(
        warnings,
        "Identity verification may be required before deposited funds become available.",
      );
    }

    /*
     * getDepositAccount() already enforces:
     * - ownership by the authenticated user;
     * - ACTIVE account status;
     * - EUR currency;
     * - safe lookup by CUID, UUID, account number or IBAN.
     */
    if (!account) {
      addUniqueMessage(
        blockingReasons,
        "The selected EUR account was not found, is inactive, or does not belong to the customer.",
      );
    }

    return {
      allowed:
        blockingReasons.length ===
        0,

      blockingReasons,
      warnings,
    };
  } catch (error: unknown) {
    logSecurityAssessmentError({
      error,

      userId:
        normalizedUserId,

      accountId:
        normalizedAccountId,
    });

    /*
     * Security checks must fail closed.
     *
     * A database or verification failure must never authorize
     * deposit creation.
     */
    return {
      allowed: false,

      blockingReasons: [
        "The deposit security verification could not be completed. Please try again shortly.",
      ],

      warnings: [],
    };
  }
}
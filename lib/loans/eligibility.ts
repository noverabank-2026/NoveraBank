import {
  KycStatus,
  LoanApplicationStatus,
  UserStatus,
} from "@prisma/client";

import {
  LOAN_ALLOWED_TERMS_BY_TYPE,
  LOAN_AMOUNT_LIMITS,
} from "@/lib/loans/constants";
import type {
  CreateLoanApplicationInput,
} from "@/lib/loans/types";
import { prisma } from "@/lib/prisma";

export type LoanEligibilityResult = {
  eligible: boolean;
  canSubmit: boolean;
  informationalWarnings: string[];
  blockingReasons: string[];
};

const ELIGIBLE_USER_STATUSES: ReadonlySet<UserStatus> =
  new Set<UserStatus>([
    UserStatus.ACTIVE,
    UserStatus.PENDING_KYC,
  ]);

const OPEN_LOAN_APPLICATION_STATUSES: readonly LoanApplicationStatus[] =
  [
    LoanApplicationStatus.SUBMITTED,
    LoanApplicationStatus.UNDER_REVIEW,
    LoanApplicationStatus.MORE_INFORMATION_REQUIRED,
  ];

export async function evaluateLoanEligibility({
  userId,
  input,
}: {
  userId: string;
  input: CreateLoanApplicationInput;
}): Promise<LoanEligibilityResult> {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      status: true,
      deletedAt: true,
      kycCase: {
        select: {
          status: true,
        },
      },
      loanApplications: {
        where: {
          status: {
            in: [...OPEN_LOAN_APPLICATION_STATUSES],
          },
        },
        select: {
          id: true,
        },
        take: 5,
      },
    },
  });

  const blockingReasons: string[] = [];
  const informationalWarnings: string[] = [];

  if (!user || user.deletedAt) {
    blockingReasons.push(
      "The customer account was not found.",
    );
  } else {
    if (
      !ELIGIBLE_USER_STATUSES.has(user.status)
    ) {
      blockingReasons.push(
        "The customer account is not eligible to submit a loan application.",
      );
    }

    if (
      user.kycCase?.status !== KycStatus.VERIFIED
    ) {
      informationalWarnings.push(
        "Identity verification may be required before loan funds can be released.",
      );
    }

    if (user.loanApplications.length >= 5) {
      informationalWarnings.push(
        "Several loan applications are already under review.",
      );
    }
  }

  const limits =
    LOAN_AMOUNT_LIMITS[input.type];

  if (
    input.requestedAmount < limits.minimum ||
    input.requestedAmount > limits.maximum
  ) {
    blockingReasons.push(
      "The requested amount is outside the limits for the selected loan type.",
    );
  }

  const allowedTerms =
    LOAN_ALLOWED_TERMS_BY_TYPE[input.type];

  if (
    !allowedTerms.includes(
      input.requestedTermMonths,
    )
  ) {
    blockingReasons.push(
      "The selected term is not available for this loan type.",
    );
  }

  const eligible =
    blockingReasons.length === 0;

  return {
    eligible,
    canSubmit: eligible,
    informationalWarnings,
    blockingReasons,
  };
}
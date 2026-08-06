import { randomUUID } from "node:crypto";

import {
  LoanApplicationStatus,
  LoanStatus,
  Prisma,
} from "@prisma/client";

import {
  creditLoanAccount,
} from "@/lib/accounts/credit-loan";
import type {
  AdminLoanActionContext,
  AdminLoanActionResult,
} from "@/lib/loans/admin-types";
import {
  parseAdminLoanAction,
} from "@/lib/loans/admin-validation";
import {
  createLoanHistoryEvent,
} from "@/lib/loans/loan-history";
import {
  sendLoanNotification,
  type SendLoanNotificationInput,
} from "@/lib/notifications/send-loan-notification";
import { prisma } from "@/lib/prisma";

function createLoanNumber(): string {
  const date = new Date();

  const datePart = [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("");

  const randomPart = randomUUID()
    .replace(/-/g, "")
    .slice(0, 10)
    .toUpperCase();

  return `NVR-LN-${datePart}-${randomPart}`;
}

function addMonths(
  date: Date,
  months: number,
): Date {
  const result = new Date(date);

  result.setUTCMonth(
    result.getUTCMonth() + months,
  );

  return result;
}

function calculateLoanTerms({
  principal,
  annualRate,
  termMonths,
}: {
  principal: Prisma.Decimal;
  annualRate: Prisma.Decimal;
  termMonths: number;
}) {
  const principalNumber =
    principal.toNumber();

  const monthlyRate =
    annualRate.toNumber() / 100 / 12;

  const installment =
    monthlyRate === 0
      ? principalNumber / termMonths
      : (principalNumber *
          monthlyRate *
          Math.pow(
            1 + monthlyRate,
            termMonths,
          )) /
        (Math.pow(
          1 + monthlyRate,
          termMonths,
        ) -
          1);

  const totalRepayable =
    installment * termMonths;

  return {
    installmentAmount:
      new Prisma.Decimal(
        installment.toFixed(8),
      ),
    totalRepayable:
      new Prisma.Decimal(
        totalRepayable.toFixed(8),
      ),
  };
}

function getApplicationReference(
  publicId: string,
): string {
  return publicId;
}

/**
 * Notifications and emails are deliberately dispatched after the related
 * database transaction has committed.
 *
 * A temporary Resend or notification failure must never roll back an
 * approved, rejected or funded banking operation.
 */
async function dispatchLoanNotificationSafely(
  input: SendLoanNotificationInput,
): Promise<void> {
  try {
    const result =
      await sendLoanNotification(input);

    if (!result.email.success) {
      console.error(
        "[LOAN_EMAIL_DELIVERY_FAILED]",
        {
          applicationId:
            input.applicationId,
          userId: input.userId,
          kind: input.kind,
          attempted:
            result.email.attempted,
          error: result.email.error,
        },
      );
    }
  } catch (error) {
    console.error(
      "[LOAN_NOTIFICATION_DISPATCH_ERROR]",
      {
        applicationId:
          input.applicationId,
        userId: input.userId,
        kind: input.kind,
        error,
      },
    );
  }
}

export async function executeAdminLoanAction(
  context: AdminLoanActionContext,
): Promise<AdminLoanActionResult> {
  const input =
    parseAdminLoanAction(
      context.input,
    );

  const application =
    await prisma.loanApplication.findUnique({
      where: {
        id: context.applicationId,
      },
      include: {
        loan: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            accounts: {
              where: {
                status: "ACTIVE",
              },
              orderBy: {
                createdAt: "asc",
              },
              select: {
                id: true,
                currency: true,
                iban: true,
              },
            },
          },
        },
      },
    });

  if (!application) {
    throw new Error(
      "The loan application was not found.",
    );
  }

  if (
    input.action !== "FUND" &&
    [
      LoanApplicationStatus.REJECTED,
      LoanApplicationStatus.CANCELLED,
      LoanApplicationStatus.EXPIRED,
    ].some(
      (status) =>
        application.status === status,
    )
  ) {
    throw new Error(
      "This loan application can no longer be modified.",
    );
  }

  const reference =
    getApplicationReference(
      application.publicId,
    );

  if (input.action === "APPROVE") {
    const approvedAmount =
      new Prisma.Decimal(
        input.approvedAmount,
      );

    const interestRate =
      new Prisma.Decimal(
        input.annualInterestRate,
      );

    const calculatedTerms =
      calculateLoanTerms({
        principal: approvedAmount,
        annualRate: interestRate,
        termMonths:
          input.termMonths,
      });

    const updated =
      await prisma.$transaction(
        async (transaction) => {
          const result =
            await transaction.loanApplication.update({
              where: {
                id: application.id,
              },
              data: {
                status:
                  LoanApplicationStatus.APPROVED,
                approvedAmount,
                approvedInterestRate:
                  interestRate,
                approvedTermMonths:
                  input.termMonths,
                reviewedAt:
                  new Date(),
                approvedAt:
                  new Date(),
                rejectedAt: null,
                rejectionCode: null,
                rejectionReason: null,
              },
            });

          await createLoanHistoryEvent(
            {
              applicationId:
                application.id,
              decidedById:
                context.actor.id,
              decision: "APPROVED",
              riskScore:
                application.riskScore,
              creditScore:
                application.creditScore,
              approvedAmount:
                approvedAmount.toString(),
              interestRate:
                interestRate.toString(),
              termMonths:
                input.termMonths,
              reason:
                input.reason ||
                "Loan application approved by administrator.",
            },
            transaction,
          );

          return result;
        },
      );

    await dispatchLoanNotificationSafely({
      userId:
        application.userId,
      kind: "APPROVED",
      loanReference:
        reference,
      applicationId:
        application.id,
      amount:
        approvedAmount.toString(),
      currency:
        application.currency,
      customerEmail:
        application.user.email,
      customerFirstName:
        application.user.firstName,
      annualInterestRate:
        interestRate.toString(),
      termMonths:
        input.termMonths,
      monthlyPayment:
        calculatedTerms.installmentAmount.toFixed(
          2,
        ),
    });

    return {
      applicationId:
        updated.id,
      publicId:
        updated.publicId,
      applicationStatus:
        updated.status,
      loanId: null,
      loanNumber: null,
      loanStatus: null,
      transactionId: null,
      transactionReference: null,
      message:
        "Loan application approved successfully.",
    };
  }

  if (input.action === "REJECT") {
    const updated =
      await prisma.$transaction(
        async (transaction) => {
          const result =
            await transaction.loanApplication.update({
              where: {
                id: application.id,
              },
              data: {
                status:
                  LoanApplicationStatus.REJECTED,
                reviewedAt:
                  new Date(),
                rejectedAt:
                  new Date(),
                approvedAt: null,
                rejectionCode:
                  input.rejectionCode ??
                  "ADMIN_REJECTED",
                rejectionReason:
                  input.reason,
              },
            });

          await createLoanHistoryEvent(
            {
              applicationId:
                application.id,
              decidedById:
                context.actor.id,
              decision: "REJECTED",
              riskScore:
                application.riskScore,
              creditScore:
                application.creditScore,
              reason:
                input.reason,
            },
            transaction,
          );

          return result;
        },
      );

    await dispatchLoanNotificationSafely({
      userId:
        application.userId,
      kind: "REJECTED",
      loanReference:
        reference,
      applicationId:
        application.id,
      message:
        input.reason,
      customerEmail:
        application.user.email,
      customerFirstName:
        application.user.firstName,
    });

    return {
      applicationId:
        updated.id,
      publicId:
        updated.publicId,
      applicationStatus:
        updated.status,
      loanId: null,
      loanNumber: null,
      loanStatus: null,
      transactionId: null,
      transactionReference: null,
      message:
        "Loan application rejected successfully.",
    };
  }

  if (
    input.action ===
    "REQUEST_INFORMATION"
  ) {
    const requestedAt =
      new Date();

    const existingMetadata =
      application.metadata &&
      typeof application.metadata ===
        "object" &&
      !Array.isArray(
        application.metadata,
      )
        ? application.metadata
        : {};

    const updated =
      await prisma.$transaction(
        async (transaction) => {
          const result =
            await transaction.loanApplication.update({
              where: {
                id: application.id,
              },
              data: {
                status:
                  LoanApplicationStatus.MORE_INFORMATION_REQUIRED,
                reviewedAt:
                  requestedAt,
                metadata: {
                  ...existingMetadata,
                  informationRequest: {
                    message:
                      input.message,
                    requestedAt:
                      requestedAt.toISOString(),
                    requestedById:
                      context.actor.id,
                  },
                } as Prisma.InputJsonValue,
              },
            });

          await createLoanHistoryEvent(
            {
              applicationId:
                application.id,
              decidedById:
                context.actor.id,
              decision:
                "MORE_INFORMATION_REQUIRED",
              riskScore:
                application.riskScore,
              creditScore:
                application.creditScore,
              reason:
                input.message,
            },
            transaction,
          );

          return result;
        },
      );

    await dispatchLoanNotificationSafely({
      userId:
        application.userId,
      kind:
        "INFORMATION_REQUIRED",
      loanReference:
        reference,
      applicationId:
        application.id,
      message:
        input.message,
      requestedItems: [
        input.message,
      ],
      customerEmail:
        application.user.email,
      customerFirstName:
        application.user.firstName,
    });

    return {
      applicationId:
        updated.id,
      publicId:
        updated.publicId,
      applicationStatus:
        updated.status,
      loanId: null,
      loanNumber: null,
      loanStatus: null,
      transactionId: null,
      transactionReference: null,
      message:
        "Additional information requested successfully.",
    };
  }

  if (
    application.status !==
    LoanApplicationStatus.APPROVED
  ) {
    throw new Error(
      "Only an approved loan application can be funded.",
    );
  }

  if (
    !application.approvedAmount ||
    !application.approvedInterestRate ||
    !application.approvedTermMonths
  ) {
    throw new Error(
      "The approved loan terms are incomplete.",
    );
  }

  if (application.loan) {
    throw new Error(
      "This loan application has already been funded.",
    );
  }

  const destinationAccount =
    input.accountId
      ? application.user.accounts.find(
          (account) =>
            account.id ===
            input.accountId,
        )
      : application.user.accounts.find(
          (account) =>
            account.currency ===
            application.currency,
        );

  if (!destinationAccount) {
    throw new Error(
      "No active customer account is available for the loan currency.",
    );
  }

  const fundedAt =
    new Date();

  const loanNumber =
    createLoanNumber();

  const calculatedTerms =
    calculateLoanTerms({
      principal:
        application.approvedAmount,
      annualRate:
        application.approvedInterestRate,
      termMonths:
        application.approvedTermMonths,
    });

  const funded =
    await prisma.$transaction(
      async (transaction) => {
        const loan =
          await transaction.loan.create({
            data: {
              applicationId:
                application.id,
              userId:
                application.userId,
              disbursementAccountId:
                destinationAccount.id,
              loanNumber,
              type:
                application.type,
              status:
                LoanStatus.ACTIVE,
              principalAmount:
                application.approvedAmount!,
              outstandingPrincipal:
                application.approvedAmount!,
              currency:
                application.currency,
              annualInterestRate:
                application.approvedInterestRate!,
              annualPercentageRate:
                application.approvedInterestRate!,
              termMonths:
                application.approvedTermMonths!,
              installmentAmount:
                calculatedTerms.installmentAmount,
              totalRepayable:
                calculatedTerms.totalRepayable,
              disbursedAt:
                fundedAt,
              firstPaymentDate:
                addMonths(
                  fundedAt,
                  1,
                ),
              maturityDate:
                addMonths(
                  fundedAt,
                  application.approvedTermMonths!,
                ),
              nextPaymentDate:
                addMonths(
                  fundedAt,
                  1,
                ),
              metadata: {
                fundedByAdminId:
                  context.actor.id,
              },
            },
          });

        const creditResult =
          await creditLoanAccount({
            transaction,
            userId:
              application.userId,
            accountId:
              destinationAccount.id,
            amount:
              application.approvedAmount!,
            currency:
              application.currency,
            loanId:
              loan.id,
            loanNumber:
              loan.loanNumber,
            idempotencyKey:
              input.idempotencyKey,
          });

        await createLoanHistoryEvent(
          {
            applicationId:
              application.id,
            decidedById:
              context.actor.id,
            decision: "FUNDED",
            riskScore:
              application.riskScore,
            creditScore:
              application.creditScore,
            approvedAmount:
              application.approvedAmount!.toString(),
            interestRate:
              application.approvedInterestRate!.toString(),
            termMonths:
              application.approvedTermMonths!,
            reason:
              "Approved loan funded and credited to the customer account.",
            decisionData: {
              loanId:
                loan.id,
              loanNumber:
                loan.loanNumber,
              accountId:
                destinationAccount.id,
              transactionId:
                creditResult
                  .bankingTransaction.id,
              transactionReference:
                creditResult
                  .bankingTransaction
                  .reference,
            },
          },
          transaction,
        );

        return {
          loan,
          creditResult,
        };
      },
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel
            .Serializable,
        maxWait: 10_000,
        timeout: 20_000,
      },
    );

  await dispatchLoanNotificationSafely({
    userId:
      application.userId,
    kind: "FUNDED",
    loanReference:
      reference,
    applicationId:
      application.id,
    amount:
      application.approvedAmount.toString(),
    currency:
      application.currency,
    transactionReference:
      funded.creditResult
        .bankingTransaction
        .reference,
    customerEmail:
      application.user.email,
    customerFirstName:
      application.user.firstName,
    annualInterestRate:
      application.approvedInterestRate.toString(),
    termMonths:
      application.approvedTermMonths,
    monthlyPayment:
      calculatedTerms.installmentAmount.toFixed(
        2,
      ),
    destinationIban:
      destinationAccount.iban ||
      "Novera account",
    fundedAt:
      fundedAt.toISOString(),
  });

  return {
    applicationId:
      application.id,
    publicId:
      application.publicId,
    applicationStatus:
      application.status,
    loanId:
      funded.loan.id,
    loanNumber:
      funded.loan.loanNumber,
    loanStatus:
      funded.loan.status,
    transactionId:
      funded.creditResult
        .bankingTransaction.id,
    transactionReference:
      funded.creditResult
        .bankingTransaction.reference,
    message:
      "Loan funded successfully.",
  };
}
import {
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";

import {
  Prisma,
  WithdrawalComplianceStatus,
  WithdrawalStatus,
} from "@prisma/client";

import {
  WITHDRAW_QUOTE_TTL_MINUTES,
  WITHDRAW_REFERENCE_PREFIX,
  WITHDRAW_TERMS_VERSION,
} from "@/lib/withdraw/constants";
import {
  calculateWithdrawal,
} from "@/lib/withdraw/calculator";
import {
  evaluateWithdrawalEligibility,
} from "@/lib/withdraw/eligibility";
import {
  getWithdrawalLimitSnapshot,
} from "@/lib/withdraw/limits";
import {
  getWithdrawAccount,
  getWithdrawalHistory,
  getWithdrawalMethodById,
  getWithdrawalQuoteByToken,
} from "@/lib/withdraw/queries";
import {
  assessWithdrawalSecurity,
} from "@/lib/withdraw/security";
import {
  serializeConfirmedWithdrawal,
  serializeWithdrawAccount,
  serializeWithdrawalHistoryItem,
} from "@/lib/withdraw/serializers";
import type {
  ConfirmWithdrawInput,
  ConfirmWithdrawResult,
  WithdrawMethod,
  WithdrawQuoteInput,
  WithdrawQuoteResult,
  WithdrawalHistoryResult,
} from "@/lib/withdraw/types";
import {
  WithdrawError,
} from "@/lib/withdraw/types";
import { prisma } from "@/lib/prisma";

function buildReference(): string {
  return `${WITHDRAW_REFERENCE_PREFIX}-${Date.now()}-${randomBytes(
    3,
  )
    .toString("hex")
    .toUpperCase()}`;
}

function buildQuoteToken(): string {
  return randomBytes(32).toString("hex");
}

function hashRequest(value: unknown): string {
  return createHash("sha256")
    .update(JSON.stringify(value))
    .digest("hex");
}

function serializeMethod(
  method: NonNullable<
    Awaited<
      ReturnType<typeof getWithdrawalMethodById>
    >
  >,
): WithdrawMethod {
  return {
    id: method.id,
    publicId: method.publicId,
    code: method.code,
    name: method.name,
    provider: method.provider,
    type: method.type,
    enabled: method.enabled,
    country: method.country,
    currency: method.currency,
    processingTimeMinutes:
      method.processingTimeMinutes,
    processingTimeDescription:
      method.processingTimeDescription ||
      "Processing time depends on the selected method.",
    minimumAmount: method.minimumAmount.toString(),
    maximumAmount:
      method.maximumAmount?.toString() ?? null,
    fixedFee: method.fixedFee.toString(),
    percentageFee:
      method.percentageFee.toString(),
    supportsInstantWithdrawal:
      method.supportsInstantWithdrawal,
    priority: method.priority,
  };
}

export async function createWithdrawalQuote(
  input: WithdrawQuoteInput,
): Promise<WithdrawQuoteResult> {
  const [account, method, user] = await Promise.all([
    getWithdrawAccount(
      input.userId,
      input.accountId,
    ),
    getWithdrawalMethodById(input.methodId),
    prisma.user.findUnique({
      where: {
        id: input.userId,
      },
      select: {
        id: true,
        countryCode: true,
        kycCase: {
          select: {
            status: true,
            riskLevel: true,
          },
        },
      },
    }),
  ]);

  if (!user) {
    throw new WithdrawError(
      "USER_NOT_FOUND",
      "The customer account was not found.",
      404,
    );
  }

  if (!account) {
    throw new WithdrawError(
      "ACCOUNT_NOT_FOUND",
      "The selected account was not found or is unavailable.",
      404,
    );
  }

  if (!method) {
    throw new WithdrawError(
      "METHOD_NOT_FOUND",
      "The selected withdrawal method was not found.",
      404,
    );
  }

  const serializedAccount =
    serializeWithdrawAccount(account);
  const serializedMethod =
    serializeMethod(method);

  if (
    serializedAccount.currency !==
    input.currency
  ) {
    throw new WithdrawError(
      "CURRENCY_MISMATCH",
      "The withdrawal currency must match the source account currency.",
      422,
    );
  }

  const limits =
    await getWithdrawalLimitSnapshot({
      userId: input.userId,
      accountId: account.id,
      countryCode: account.countryCode,
      currency: account.currency,
    });

  const calculation = calculateWithdrawal({
    amount: input.amount,
    currency: input.currency,
    method: serializedMethod,
  });

  const eligibility =
    evaluateWithdrawalEligibility({
      userId: input.userId,
      accountId: account.id,
      accountStatus: account.status,
      accountOwnerId: account.userId,
      accountCurrency: account.currency,
      accountCountryCode:
        account.countryCode,
      availableBalance:
        account.availableBalance.toString(),
      kycStatus:
        user.kycCase?.status ?? null,
      riskLevel:
        user.kycCase?.riskLevel ?? null,
      amount: input.amount,
      method: serializedMethod,
      limits,
    });

  if (
    Number(calculation.totalDeduction) >
    Number(account.availableBalance)
  ) {
    throw new WithdrawError(
      "INSUFFICIENT_BALANCE",
      "The withdrawal amount and fees exceed the available balance.",
      409,
    );
  }

  if (!eligibility.eligible) {
    throw new WithdrawError(
      "METHOD_UNAVAILABLE",
      eligibility.reasons[0] ||
        "This withdrawal is not currently available.",
      409,
      {
        reasons: eligibility.reasons,
      },
    );
  }

  const expiresAt = new Date(
    Date.now() +
      WITHDRAW_QUOTE_TTL_MINUTES *
        60_000,
  );

  const quote =
    await prisma.withdrawalQuote.create({
      data: {
        methodId: method.id,
        amount: calculation.amount,
        currency: calculation.currency,
        fee: calculation.fee.totalFee,
        taxes: calculation.fee.taxes,
        exchangeRate:
          calculation.exchangeRate,
        totalDeduction:
          calculation.totalDeduction,
        customerReceives:
          calculation.customerReceives,
        receiveCurrency:
          calculation.receiveCurrency,
        quoteToken: buildQuoteToken(),
        expiresAt,
      },
      select: {
        id: true,
        quoteToken: true,
        expiresAt: true,
      },
    });

  return {
    quoteId: quote.id,
    quoteToken: quote.quoteToken,
    expiresAt:
      quote.expiresAt.toISOString(),
    account: serializedAccount,
    method: serializedMethod,
    calculation,
    limits,
    eligibility,
  };
}

export async function confirmWithdrawal(
  input: ConfirmWithdrawInput,
): Promise<ConfirmWithdrawResult> {
  if (!input.termsAccepted) {
    throw new WithdrawError(
      "TERMS_REQUIRED",
      "You must accept the withdrawal terms.",
      422,
    );
  }

  const quote =
    await getWithdrawalQuoteByToken(
      input.quoteToken,
    );

  if (!quote) {
    throw new WithdrawError(
      "QUOTE_NOT_FOUND",
      "The withdrawal quote was not found.",
      404,
    );
  }

  if (quote.usedAt) {
    throw new WithdrawError(
      "QUOTE_ALREADY_USED",
      "The withdrawal quote has already been used.",
      409,
    );
  }

  if (
    quote.expiresAt.getTime() <=
    Date.now()
  ) {
    throw new WithdrawError(
      "QUOTE_EXPIRED",
      "The withdrawal quote has expired.",
      410,
    );
  }

  const method = quote.method;

  const account =
    await prisma.account.findFirst({
      where: {
        userId: input.userId,
        currency: quote.currency,
        status: "ACTIVE",
      },
      orderBy: {
        createdAt: "asc",
      },
      select: {
        id: true,
        userId: true,
        availableBalance: true,
        countryCode: true,
      },
    });

  if (!account) {
    throw new WithdrawError(
      "ACCOUNT_NOT_FOUND",
      "No eligible source account was found.",
      404,
    );
  }

  const security =
    await assessWithdrawalSecurity({
      userId: input.userId,
      accountId: account.id,
      amount: quote.amount.toString(),
      currency: quote.currency,
      methodType: method.type,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
    });

  if (!security.allowed) {
    throw new WithdrawError(
      "SECURITY_REVIEW_REQUIRED",
      "This withdrawal requires a security review.",
      409,
      {
        riskScore: security.riskScore,
      },
    );
  }

  const requestHash = hashRequest({
    quoteToken: input.quoteToken,
    userId: input.userId,
    termsVersion:
      input.termsVersion ||
      WITHDRAW_TERMS_VERSION,
  });

  return prisma.$transaction(
    async (transaction) => {
      const idempotency =
        await transaction.idempotencyRecord.findUnique({
          where: {
            key: input.idempotencyKey,
          },
        });

      if (idempotency) {
        if (
          idempotency.requestHash !==
          requestHash
        ) {
          throw new WithdrawError(
            "IDEMPOTENCY_CONFLICT",
            "This idempotency key was already used for another request.",
            409,
          );
        }

        const previous =
          await transaction.withdrawal.findFirst({
            where: {
              idempotencyKey:
                input.idempotencyKey,
              userId: input.userId,
            },
          });

        if (previous) {
          return serializeConfirmedWithdrawal(
            previous,
          );
        }
      }

      const freshAccount =
        await transaction.account.findUnique({
          where: {
            id: account.id,
          },
          select: {
            id: true,
            availableBalance: true,
          },
        });

      if (
        !freshAccount ||
        Number(
          freshAccount.availableBalance,
        ) <
          Number(
            quote.totalDeduction,
          )
      ) {
        throw new WithdrawError(
          "INSUFFICIENT_BALANCE",
          "The account balance is no longer sufficient.",
          409,
        );
      }

      const complianceStatus =
        security.requiresManualReview
          ? WithdrawalComplianceStatus.MANUAL_REVIEW
          : WithdrawalComplianceStatus.APPROVED;

      const withdrawal =
        await transaction.withdrawal.create({
          data: {
            reference: buildReference(),
            userId: input.userId,
            accountId: account.id,
            methodId: method.id,
            providerId:
              method.providerId,
            amount: quote.amount,
            currency: quote.currency,
            fee: quote.fee,
            exchangeRate:
              quote.exchangeRate,
            processingTime:
              method.processingTimeMinutes,
            status:
              WithdrawalStatus.PENDING,
            riskScore:
              security.riskScore,
            complianceStatus,
            destinationDetails:
              (input.destinationDetails ??
                {}) as Prisma.InputJsonValue,
            idempotencyKey:
              input.idempotencyKey,
            quotes: {
              connect: {
                id: quote.id,
              },
            },
            history: {
              create: {
                status:
                  WithdrawalStatus.PENDING,
                title:
                  "Withdrawal submitted",
                description:
                  "The withdrawal request was received successfully.",
                metadata: {
                  termsVersion:
                    input.termsVersion ||
                    WITHDRAW_TERMS_VERSION,
                  riskScore:
                    security.riskScore,
                },
              },
            },
          },
        });

      await transaction.withdrawalQuote.update({
        where: {
          id: quote.id,
        },
        data: {
          usedAt: new Date(),
        },
      });

      if (!idempotency) {
        await transaction.idempotencyRecord.create({
          data: {
            key: input.idempotencyKey,
            scope:
              "withdrawal.confirm",
            requestHash,
            responseStatus: 201,
            responseBody: {
              withdrawalId:
                withdrawal.id,
              reference:
                withdrawal.reference,
            },
            expiresAt: new Date(
              Date.now() +
                24 *
                  60 *
                  60 *
                  1000,
            ),
          },
        });
      }

      return serializeConfirmedWithdrawal(
        withdrawal,
      );
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel
          .Serializable,
      maxWait: 10_000,
      timeout: 20_000,
    },
  );
}

export async function listWithdrawalHistory({
  userId,
  cursor,
  limit = 20,
}: {
  userId: string;
  cursor?: string;
  limit?: number;
}): Promise<WithdrawalHistoryResult> {
  const rows =
    await getWithdrawalHistory({
      userId,
      cursor,
      limit,
    });

  const hasMore =
    rows.length > limit;

  const items = hasMore
    ? rows.slice(0, limit)
    : rows;

  return {
    items: items.map(
      serializeWithdrawalHistoryItem,
    ),
    nextCursor: hasMore
      ? items.at(-1)?.id ?? null
      : null,
  };
}

export function createWithdrawalIdempotencyKey(): string {
  return randomUUID();
}

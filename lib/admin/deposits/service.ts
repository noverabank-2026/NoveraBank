import {
  AccountStatus,
  AuditActorType,
  BalanceType,
  NotificationChannel,
  NotificationStatus,
  NotificationType,
  Prisma,
  TransactionDirection,
  TransactionStatus,
  TransactionType,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

import {
  findAdminDepositById,
  findAdminDeposits,
  getAdminDepositSummary,
} from "./queries";
import {
  parseAdminDepositMetadata,
  serializeAdminDepositDetails,
  serializeAdminDepositListItem,
} from "./serializers";
import type {
  AdminDepositActionInput,
  AdminDepositActionResult,
  AdminDepositDetails,
  AdminDepositListInput,
  AdminDepositListResult,
  AdminDepositMetadata,
} from "./types";

const REVIEWABLE_STATUSES =
  new Set<TransactionStatus>([
    TransactionStatus.CREATED,
    TransactionStatus.PENDING,
    TransactionStatus.PROCESSING,
    TransactionStatus.AUTHORIZED,
  ]);

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(
  value: string,
): boolean {
  return UUID_PATTERN.test(value);
}

function buildDepositIdentifierWhere(
  value: string,
): Prisma.DepositWhereInput {
  const normalizedValue =
    value.trim();

  if (isUuid(normalizedValue)) {
    return {
      OR: [
        {
          publicId:
            normalizedValue,
        },
        {
          reference:
            normalizedValue,
        },
      ],
    };
  }

  return {
    OR: [
      {
        id: normalizedValue,
      },
      {
        reference:
          normalizedValue,
      },
    ],
  };
}

export class AdminDepositError
  extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "AdminDepositError";
  }
}

function toJsonInput(
  value: Record<string, unknown>,
): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function assertReviewableDeposit(
  status: TransactionStatus,
): void {
  if (
    !REVIEWABLE_STATUSES.has(status)
  ) {
    throw new AdminDepositError(
      "DEPOSIT_ALREADY_FINALIZED",
      "This deposit has already received a final decision.",
      409,
    );
  }
}

function assertDepositCanBeApproved({
  metadata,
  accountStatus,
  depositCurrency,
  accountCurrency,
}: {
  metadata: AdminDepositMetadata;
  accountStatus: AccountStatus;
  depositCurrency: string;
  accountCurrency: string;
}): void {
  if (
    metadata.proof.status ===
      "NOT_UPLOADED" ||
    !metadata.proof.storagePath
  ) {
    throw new AdminDepositError(
      "DEPOSIT_PROOF_REQUIRED",
      "A payment proof must be uploaded before this deposit can be approved.",
      409,
    );
  }

  if (
    !metadata.confirmedByCustomerAt
  ) {
    throw new AdminDepositError(
      "CUSTOMER_CONFIRMATION_REQUIRED",
      "The customer has not confirmed this deposit.",
      409,
    );
  }

  if (
    accountStatus !==
    AccountStatus.ACTIVE
  ) {
    throw new AdminDepositError(
      "ACCOUNT_NOT_ACTIVE",
      "The destination account is not active.",
      409,
    );
  }

  if (
    depositCurrency !==
    accountCurrency
  ) {
    throw new AdminDepositError(
      "CURRENCY_MISMATCH",
      "The deposit currency does not match the destination account currency.",
      409,
    );
  }
}

function buildDecisionMetadata({
  metadata,
  input,
  adminId,
  decidedAt,
}: {
  metadata: AdminDepositMetadata;
  input: AdminDepositActionInput;
  adminId: string;
  decidedAt: Date;
}): AdminDepositMetadata {
  const decision = {
    action: input.action,
    adminId,
    decidedAt:
      decidedAt.toISOString(),
    ...("reason" in input
      ? { reason: input.reason }
      : {}),
    ...("note" in input &&
    input.note
      ? { note: input.note }
      : {}),
  };

  return {
    ...metadata,
    lifecycleStatus:
      input.action === "APPROVE"
        ? "CREDITED"
        : input.action ===
            "MARK_UNCONFIRMED"
          ? "PAYMENT_UNCONFIRMED"
          : "CANCELLED",
    proof: {
      ...metadata.proof,
      status:
        input.action === "APPROVE"
          ? "VERIFIED"
          : input.action ===
              "MARK_UNCONFIRMED"
            ? "REJECTED"
            : metadata.proof.status,
    },
    creditedAt:
      input.action === "APPROVE"
        ? decidedAt.toISOString()
        : metadata.creditedAt ??
          null,
    adminDecision: decision,
  };
}

async function createNotification(
  tx: Prisma.TransactionClient,
  {
    userId,
    title,
    body,
    data,
  }: {
    userId: string;
    title: string;
    body: string;
    data: Record<string, unknown>;
  },
): Promise<boolean> {
  await tx.notification.create({
    data: {
      userId,
      type: NotificationType.TRANSACTION,
      channel:
        NotificationChannel.IN_APP,
      status:
        NotificationStatus.DELIVERED,
      title,
      body,
      data: toJsonInput(data),
      sentAt: new Date(),
      deliveredAt: new Date(),
    },
  });

  return true;
}

async function createAuditLog(
  tx: Prisma.TransactionClient,
  {
    adminId,
    action,
    depositId,
    beforeData,
    afterData,
  }: {
    adminId: string;
    action: string;
    depositId: string;
    beforeData: Record<string, unknown>;
    afterData: Record<string, unknown>;
  },
): Promise<void> {
  await tx.auditLog.create({
    data: {
      actorId: adminId,
      actorType: AuditActorType.STAFF,
      action,
      entityType: "Deposit",
      entityId: depositId,
      beforeData:
        toJsonInput(beforeData),
      afterData:
        toJsonInput(afterData),
    },
  });
}

export async function listAdminDeposits(
  input: AdminDepositListInput,
): Promise<AdminDepositListResult> {
  const [
    result,
    summary,
  ] = await Promise.all([
    findAdminDeposits(input),
    getAdminDepositSummary(),
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(
      result.total / input.pageSize,
    ),
  );

  return {
    items: result.items.map(
      serializeAdminDepositListItem,
    ),
    pagination: {
      page: input.page,
      pageSize: input.pageSize,
      totalItems: result.total,
      totalPages,
      hasPreviousPage:
        input.page > 1,
      hasNextPage:
        input.page < totalPages,
    },
    summary,
  };
}

export async function getAdminDeposit(
  depositId: string,
): Promise<AdminDepositDetails> {
  const deposit =
    await findAdminDepositById(
      depositId,
    );

  if (!deposit) {
    throw new AdminDepositError(
      "DEPOSIT_NOT_FOUND",
      "The requested deposit was not found.",
      404,
    );
  }

  return serializeAdminDepositDetails(
    deposit,
  );
}

export async function performAdminDepositAction(
  depositId: string,
  adminId: string,
  input: AdminDepositActionInput,
): Promise<AdminDepositActionResult> {
  const result =
    await prisma.$transaction(
      async (tx) => {
        const deposit =
          await tx.deposit.findFirst({
            where:
              buildDepositIdentifierWhere(
                depositId,
              ),
            include: {
              user: {
                select: {
                  id: true,
                  publicId: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                  phone: true,
                  countryCode: true,
                },
              },
              account: {
                select: {
                  id: true,
                  publicId: true,
                  displayName: true,
                  accountNumber: true,
                  iban: true,
                  currency: true,
                  status: true,
                  availableBalance: true,
                  currentBalance: true,
                },
              },
              paymentMethod: {
                select: {
                  id: true,
                  publicId: true,
                  code: true,
                  displayName: true,
                },
              },
              provider: {
                select: {
                  id: true,
                  publicId: true,
                  code: true,
                  name: true,
                },
              },
              transaction: {
                select: {
                  id: true,
                  publicId: true,
                  reference: true,
                  status: true,
                  completedAt: true,
                },
              },
            },
          });

        if (!deposit) {
          throw new AdminDepositError(
            "DEPOSIT_NOT_FOUND",
            "The requested deposit was not found.",
            404,
          );
        }

        assertReviewableDeposit(
          deposit.status,
        );

        const metadata =
          parseAdminDepositMetadata(
            deposit.metadata,
          );

        const now = new Date();

        const nextMetadata =
          buildDecisionMetadata({
            metadata,
            input,
            adminId,
            decidedAt: now,
          });

        const beforeData = {
          status: deposit.status,
          failureReason:
            deposit.failureReason,
          transactionId:
            deposit.transactionId,
          metadata,
        };

        let notificationTitle: string;
        let notificationBody: string;
        let emailTemplate:
          | "DEPOSIT_APPROVED"
          | "DEPOSIT_UNCONFIRMED"
          | "DEPOSIT_CANCELLED";

        if (
          input.action === "APPROVE"
        ) {
          assertDepositCanBeApproved({
            metadata,
            accountStatus:
              deposit.account.status,
            depositCurrency:
              deposit.currency,
            accountCurrency:
              deposit.account.currency,
          });

          const netAmount =
            deposit.amount.minus(
              deposit.fee,
            );

          if (netAmount.lte(0)) {
            throw new AdminDepositError(
              "INVALID_NET_AMOUNT",
              "The net deposit amount must be greater than zero.",
              409,
            );
          }

          const transactionReference =
            `DEP-${deposit.reference}`.slice(
              0,
              64,
            );

          const idempotencyKey =
            `deposit-credit:${deposit.id}`;

          const transaction =
            await tx.transaction.create({
              data: {
                initiatedById: adminId,
                toAccountId:
                  deposit.accountId,
                reference:
                  transactionReference,
                externalReference:
                  deposit.providerReference,
                idempotencyKey,
                type:
                  TransactionType.DEPOSIT,
                status:
                  TransactionStatus.COMPLETED,
                direction:
                  TransactionDirection.INCOMING,
                amount: netAmount,
                currency:
                  deposit.currency,
                feeAmount:
                  deposit.fee,
                feeCurrency:
                  deposit.currency,
                settledAmount:
                  netAmount,
                settledCurrency:
                  deposit.currency,
                description:
                  `Approved deposit ${deposit.reference}`,
                completedAt: now,
                metadata: toJsonInput({
                  depositId:
                    deposit.id,
                  depositReference:
                    deposit.reference,
                  approvedBy:
                    adminId,
                }),
              },
            });

          const updatedAccount =
            await tx.account.update({
              where: {
                id: deposit.accountId,
              },
              data: {
                availableBalance: {
                  increment: netAmount,
                },
                currentBalance: {
                  increment: netAmount,
                },
              },
              select: {
                availableBalance: true,
                currentBalance: true,
              },
            });

          await tx.accountBalanceSnapshot.createMany({
            data: [
              {
                accountId:
                  deposit.accountId,
                balanceType:
                  BalanceType.AVAILABLE,
                amount:
                  updatedAccount.availableBalance,
                currency:
                  deposit.currency,
              },
              {
                accountId:
                  deposit.accountId,
                balanceType:
                  BalanceType.CURRENT,
                amount:
                  updatedAccount.currentBalance,
                currency:
                  deposit.currency,
              },
            ],
          });

          await tx.deposit.update({
            where: {
              id: deposit.id,
            },
            data: {
              transactionId:
                transaction.id,
              status:
                TransactionStatus.COMPLETED,
              completedAt: now,
              failedAt: null,
              failureReason: null,
              metadata:
                toJsonInput(
                  nextMetadata,
                ),
            },
          });

          notificationTitle =
            "Deposit approved";
          notificationBody =
            `${Number(netAmount)} ${deposit.currency} has been credited to your Novera account.`;
          emailTemplate =
            "DEPOSIT_APPROVED";
        } else if (
          input.action ===
          "MARK_UNCONFIRMED"
        ) {
          await tx.deposit.update({
            where: {
              id: deposit.id,
            },
            data: {
              status:
                TransactionStatus.FAILED,
              failedAt: now,
              completedAt: null,
              failureReason:
                input.reason,
              metadata:
                toJsonInput(
                  nextMetadata,
                ),
            },
          });

          notificationTitle =
            "Deposit not confirmed";
          notificationBody =
            `We could not confirm deposit ${deposit.reference}. ${input.reason}`;
          emailTemplate =
            "DEPOSIT_UNCONFIRMED";
        } else {
          await tx.deposit.update({
            where: {
              id: deposit.id,
            },
            data: {
              status:
                TransactionStatus.CANCELLED,
              failedAt: now,
              completedAt: null,
              failureReason:
                input.reason,
              metadata:
                toJsonInput(
                  nextMetadata,
                ),
            },
          });

          notificationTitle =
            "Deposit cancelled";
          notificationBody =
            `Deposit ${deposit.reference} was cancelled. ${input.reason}`;
          emailTemplate =
            "DEPOSIT_CANCELLED";
        }

        const notificationCreated =
          await createNotification(
            tx,
            {
              userId: deposit.userId,
              title:
                notificationTitle,
              body:
                notificationBody,
              data: {
                depositId:
                  deposit.id,
                depositReference:
                  deposit.reference,
                action:
                  input.action,
                amount: Number(
                  deposit.amount,
                ),
                currency:
                  deposit.currency,
              },
            },
          );

        await createAuditLog(tx, {
          adminId,
          action:
            `ADMIN_DEPOSIT_${input.action}`,
          depositId:
            deposit.id,
          beforeData,
          afterData: {
            status:
              input.action ===
              "APPROVE"
                ? TransactionStatus.COMPLETED
                : input.action ===
                    "MARK_UNCONFIRMED"
                  ? TransactionStatus.FAILED
                  : TransactionStatus.CANCELLED,
            reason:
              "reason" in input
                ? input.reason
                : null,
            metadata:
              nextMetadata,
          },
        });

        return {
          depositId:
            deposit.id,
          notificationCreated,
          email: {
            template:
              emailTemplate,
            recipient:
              deposit.user.email,
            customerName:
              `${deposit.user.firstName} ${deposit.user.lastName}`.trim(),
            amount: Number(
              deposit.amount,
            ),
            currency:
              deposit.currency,
            reference:
              deposit.reference,
            ...("reason" in input
              ? {
                  reason:
                    input.reason,
                }
              : {}),
          },
        };
      },
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel.Serializable,
        maxWait: 5_000,
        timeout: 20_000,
      },
    );

  const deposit =
    await getAdminDeposit(
      result.depositId,
    );

  return {
    deposit,
    notificationCreated:
      result.notificationCreated,
    email: result.email,
  };
}
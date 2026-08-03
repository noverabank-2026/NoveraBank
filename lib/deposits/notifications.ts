import {
  NotificationChannel,
  NotificationStatus,
  NotificationType,
  Prisma,
} from "@prisma/client";

import {
  formatDepositMoney,
  formatDepositMethod,
} from "@/lib/deposits/formatters";
import { prisma } from "@/lib/prisma";

function toJsonInput(
  value: Record<string, unknown>,
): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

export async function createDepositNotification({
  userId,
  title,
  body,
  data,
}: {
  userId: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
}) {
  return prisma.notification.create({
    data: {
      userId,
      type:
        NotificationType.TRANSACTION,
      channel:
        NotificationChannel.IN_APP,
      status:
        NotificationStatus.QUEUED,
      title,
      body,
      data:
        toJsonInput(data),
    },
  });
}

export async function notifyDepositCreated({
  userId,
  depositId,
  publicId,
  reference,
  amount,
  currency,
  method,
}: {
  userId: string;
  depositId: string;
  publicId: string;
  reference: string;
  amount: number;
  currency: string;
  method:
    | "BANK_TRANSFER"
    | "CRYPTO_USDT_TRC20";
}) {
  return createDepositNotification({
    userId,
    title:
      "Deposit request created",
    body:
      `Your ${formatDepositMethod(
        method,
      )} deposit request for ${formatDepositMoney(
        amount,
        currency,
      )} is awaiting payment.`,
    data: {
      depositId,
      publicId,
      reference,
      amount,
      currency,
      method,
      lifecycleStatus:
        "AWAITING_PAYMENT",
    },
  });
}

export async function notifyDepositProofSubmitted({
  userId,
  depositId,
  publicId,
  reference,
}: {
  userId: string;
  depositId: string;
  publicId: string;
  reference: string;
}) {
  return createDepositNotification({
    userId,
    title:
      "Payment proof submitted",
    body:
      "Your payment proof was received. The deposit is now awaiting verification.",
    data: {
      depositId,
      publicId,
      reference,
      lifecycleStatus:
        "PROOF_SUBMITTED",
    },
  });
}

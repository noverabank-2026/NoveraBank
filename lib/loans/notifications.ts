import {
  NotificationChannel,
  NotificationStatus,
  NotificationType,
  Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

type CreateLoanNotificationInput = {
  userId: string;
  title: string;
  body: string;
  data?: Prisma.InputJsonValue;
};

export async function createLoanNotification({
  userId,
  title,
  body,
  data,
}: CreateLoanNotificationInput) {
  return prisma.notification.create({
    data: {
      userId,
      type: NotificationType.LOAN,
      channel: NotificationChannel.IN_APP,
      status: NotificationStatus.QUEUED,
      title,
      body,
      ...(data !== undefined
        ? {
            data,
          }
        : {}),
    },
  });
}

export async function notifyLoanApplicationCreated({
  userId,
  applicationId,
  publicId,
}: {
  userId: string;
  applicationId: string;
  publicId: string;
}) {
  return createLoanNotification({
    userId,
    title: "Loan application submitted",
    body:
      "Your loan application is under review. We will notify you when its status changes.",
    data: {
      applicationId,
      publicId,
      status: "UNDER_REVIEW",
    },
  });
}
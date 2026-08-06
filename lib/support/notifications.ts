import { prisma } from "@/lib/prisma";
import type {
  SupportNotificationType,
} from "@/lib/support/types";

export async function createSupportNotification({
  userId,
  type,
  title,
  message,
  ticketId,
  chatSessionId,
}: {
  userId: string;
  type: SupportNotificationType;
  title: string;
  message: string;
  ticketId?: string | null;
  chatSessionId?: string | null;
}) {
  return prisma.supportNotification.create({
    data: {
      userId,
      type,
      title,
      message,
      ticketId: ticketId ?? null,
      chatSessionId: chatSessionId ?? null,
    },
  });
}

export async function countUnreadSupportNotifications(
  userId: string,
): Promise<number> {
  return prisma.supportNotification.count({
    where: {
      userId,
      readAt: null,
    },
  });
}

export async function markSupportNotificationRead({
  notificationId,
  userId,
}: {
  notificationId: string;
  userId: string;
}) {
  return prisma.supportNotification.updateMany({
    where: {
      id: notificationId,
      userId,
      readAt: null,
    },
    data: {
      readAt: new Date(),
    },
  });
}

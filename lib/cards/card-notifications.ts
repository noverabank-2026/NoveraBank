import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function createCardNotification(input: {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        type: "CARD",
        channel: "IN_APP",
        status: "SENT",
        title: input.title,
        body: input.body,
        data: input.data as Prisma.InputJsonValue | undefined,
        sentAt: new Date(),
      },
    });
  } catch (error) {
    console.error("[CARD_NOTIFICATION_ERROR]", error);
  }
}

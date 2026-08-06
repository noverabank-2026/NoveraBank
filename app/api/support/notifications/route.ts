import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { prisma } from "@/lib/prisma";
import {
  SupportError,
} from "@/lib/support/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function handleSupportRouteError(error: unknown): Response {
  if (error instanceof SupportError) {
    return createKycJsonResponse(
      {
        success: false,
        code: error.code,
        message: error.message,
        ...(error.fieldErrors
          ? { fieldErrors: error.fieldErrors }
          : {}),
      },
      error.status,
    );
  }

  return handleKycRouteError(error);
}

/**
 * GET /api/support/notifications
 */
export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();

    const notifications =
      await prisma.supportNotification.findMany({
        where: {
          userId: user.id,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 50,
      });

    return createKycJsonResponse(
      {
        success: true,
        notifications: notifications.map((notification) => ({
          id: notification.id,
          type: notification.type,
          title: notification.title,
          message: notification.message,
          ticketId: notification.ticketId,
          chatSessionId: notification.chatSessionId,
          readAt:
            notification.readAt?.toISOString() ?? null,
          createdAt:
            notification.createdAt.toISOString(),
        })),
      },
      200,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

/**
 * PATCH /api/support/notifications
 *
 * Body: { notificationId: string }
 */
export async function PATCH(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const body = (await request.json().catch(() => null)) as
      | {
          notificationId?: unknown;
        }
      | null;

    if (
      !body ||
      typeof body.notificationId !== "string" ||
      body.notificationId.trim().length === 0
    ) {
      throw new SupportError(
        "VALIDATION_ERROR",
        "A valid notification identifier is required.",
        422,
      );
    }

    const result =
      await prisma.supportNotification.updateMany({
        where: {
          id: body.notificationId,
          userId: user.id,
          readAt: null,
        },
        data: {
          readAt: new Date(),
        },
      });

    if (result.count === 0) {
      throw new SupportError(
        "NOT_FOUND",
        "The support notification was not found.",
        404,
      );
    }

    return createKycJsonResponse(
      {
        success: true,
        message:
          "The support notification has been marked as read.",
      },
      200,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

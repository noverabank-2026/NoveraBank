import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { prisma } from "@/lib/prisma";
import {
  createSupportAuditLog,
} from "@/lib/support/audit";
import {
  getCustomerSupportTicket,
} from "@/lib/support/service";
import {
  SupportError,
} from "@/lib/support/types";
import {
  updateSupportTicketSchema,
} from "@/lib/support/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    ticketId: string;
  }>;
};

function getRequestIpAddress(request: Request): string | null {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || null;
  }

  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    null
  );
}

function getRequestUserAgent(request: Request): string | null {
  return request.headers.get("user-agent")?.trim() || null;
}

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
 * GET /api/support/tickets/[ticketId]
 */
export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { ticketId } = await context.params;

    const ticket = await getCustomerSupportTicket({
      userId: user.id,
      ticketId,
    });

    return createKycJsonResponse(
      {
        success: true,
        ticket,
      },
      200,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

/**
 * PATCH /api/support/tickets/[ticketId]
 *
 * Customers may close only their own ticket. Other support workflow
 * statuses remain controlled by the administrative support workspace.
 */
export async function PATCH(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { ticketId } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = updateSupportTicketSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "The support request update is invalid.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    if (parsed.data.status !== "CLOSED") {
      throw new SupportError(
        "FORBIDDEN",
        "Customers may only close their own support requests.",
        403,
      );
    }

    const existing = await prisma.supportTicket.findFirst({
      where: {
        id: ticketId,
        customerId: user.id,
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!existing) {
      throw new SupportError(
        "NOT_FOUND",
        "The support request was not found.",
        404,
      );
    }

    if (existing.status === "CLOSED") {
      const ticket = await getCustomerSupportTicket({
        userId: user.id,
        ticketId,
      });

      return createKycJsonResponse(
        {
          success: true,
          ticket,
          message: "The support request is already closed.",
        },
        200,
      );
    }

    await prisma.$transaction(async (transaction) => {
      await transaction.supportTicket.update({
        where: {
          id: ticketId,
        },
        data: {
          status: "CLOSED",
          closedAt: new Date(),
        },
      });

      await createSupportAuditLog(
        {
          userId: user.id,
          ticketId,
          action: "TICKET_CLOSED",
          metadata: {
            previousStatus: existing.status,
          },
          ipAddress: getRequestIpAddress(request),
          userAgent: getRequestUserAgent(request),
        },
        transaction,
      );
    });

    const ticket = await getCustomerSupportTicket({
      userId: user.id,
      ticketId,
    });

    return createKycJsonResponse(
      {
        success: true,
        ticket,
        message: "The support request has been closed.",
      },
      200,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

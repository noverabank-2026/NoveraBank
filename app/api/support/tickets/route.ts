import type {
  SupportTicketStatus,
} from "@prisma/client";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  createCustomerSupportTicket,
  listCustomerSupportTickets,
} from "@/lib/support/service";
import {
  SupportError,
} from "@/lib/support/types";
import {
  createSupportTicketSchema,
  supportTicketListQuerySchema,
} from "@/lib/support/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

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
 * GET /api/support/tickets
 */
export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);

    const parsed = supportTicketListQuerySchema.safeParse({
      cursor: url.searchParams.get("cursor") || undefined,
      limit: url.searchParams.get("limit") || undefined,
      status: url.searchParams.get("status") || undefined,
    });

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "The support request filters are invalid.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const result = await listCustomerSupportTickets({
      userId: user.id,
      cursor: parsed.data.cursor,
      limit: parsed.data.limit,
      status: parsed.data.status as SupportTicketStatus | undefined,
    });

    return createKycJsonResponse(
      {
        success: true,
        ...result,
      },
      200,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

/**
 * POST /api/support/tickets
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const body = await request.json().catch(() => null);
    const parsed = createSupportTicketSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Enter valid support request details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const ticket = await createCustomerSupportTicket({
      userId: user.id,
      input: parsed.data,
      ipAddress: getRequestIpAddress(request),
      userAgent: getRequestUserAgent(request),
    });

    return createKycJsonResponse(
      {
        success: true,
        ticket,
        message: "Your support request has been submitted.",
      },
      201,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

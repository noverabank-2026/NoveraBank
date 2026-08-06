import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  sendCustomerTicketMessage,
} from "@/lib/support/service";
import {
  SupportError,
} from "@/lib/support/types";
import {
  sendSupportMessageSchema,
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
 * POST /api/support/tickets/[ticketId]/messages
 */
export async function POST(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { ticketId } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = sendSupportMessageSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Enter a valid support reply.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const message = await sendCustomerTicketMessage({
      userId: user.id,
      ticketId,
      input: parsed.data,
      ipAddress: getRequestIpAddress(request),
      userAgent: getRequestUserAgent(request),
    });

    return createKycJsonResponse(
      {
        success: true,
        message,
      },
      201,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

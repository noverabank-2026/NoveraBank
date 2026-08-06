import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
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
 * GET /api/support/live-chat
 * POST /api/support/live-chat
 *
 * Live chat persistence is intentionally unavailable because the current
 * Prisma schema has no ChatSession model. No database model is assumed.
 */
export async function GET(): Promise<Response> {
  try {
    await requireKycUser();

    return createKycJsonResponse(
      {
        success: true,
        available: false,
        session: null,
        messages: [],
        message:
          "Live chat is not available yet. Please create a support request.",
      },
      200,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

export async function POST(): Promise<Response> {
  try {
    await requireKycUser();

    throw new SupportError(
      "SUPPORT_UNAVAILABLE",
      "Live chat is not available yet. Please create a support request.",
      503,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

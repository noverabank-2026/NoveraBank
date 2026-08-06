import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getSupportOverview,
} from "@/lib/support/service";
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
 * GET /api/support
 *
 * Returns the authenticated customer's Support overview.
 */
export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();
    const data = await getSupportOverview(user.id);

    return createKycJsonResponse(
      {
        success: true,
        data,
      },
      200,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

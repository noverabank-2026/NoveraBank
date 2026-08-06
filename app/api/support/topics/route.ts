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
 * GET /api/support/topics
 *
 * The current Prisma schema does not contain a HelpArticle model.
 * The endpoint therefore returns an empty list without querying a
 * model that does not exist.
 */
export async function GET(): Promise<Response> {
  try {
    await requireKycUser();

    return createKycJsonResponse(
      {
        success: true,
        topics: [],
      },
      200,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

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

export async function GET(): Promise<Response> {
  try {
    await requireKycUser();

    return createKycJsonResponse(
      {
        success: true,
        messages: [],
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
      "Live chat messages cannot be stored because no ChatSession model exists in the current Prisma schema.",
      503,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}

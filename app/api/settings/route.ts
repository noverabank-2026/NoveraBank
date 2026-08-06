import {
  getCustomerSettings,
} from "@/lib/settings/service";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  SettingsError,
} from "@/lib/settings/types";

function handleSettingsRouteError(
  error: unknown,
): Response {
  if (error instanceof SettingsError) {
    return createKycJsonResponse(
      {
        success: false,
        code: error.code,
        message: error.message,
        ...(error.fieldErrors
          ? {
              fieldErrors: error.fieldErrors,
            }
          : {}),
      },
      error.status,
    );
  }

  return handleKycRouteError(error);
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * GET /api/settings
 *
 * Returns the authenticated customer's settings using only the
 * existing User and CustomerProfile models.
 */
export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();

    const result = await getCustomerSettings(
      user.id,
    );

    return createKycJsonResponse(
      result,
      200,
    );
  } catch (error) {
    return handleSettingsRouteError(error);
  }
}

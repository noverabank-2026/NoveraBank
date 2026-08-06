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
 * GET /api/settings/notifications
 *
 * Notification preferences are not persisted because the current
 * Prisma schema does not contain confirmed notification preference
 * fields or a notification preference model.
 */
export async function GET(): Promise<Response> {
  try {
    await requireKycUser();

    return createKycJsonResponse(
      {
        success: true,
        available: false,
        settings: null,
        message:
          "Notification preferences are not available yet.",
      },
      200,
    );
  } catch (error) {
    return handleSettingsRouteError(error);
  }
}

/**
 * PATCH /api/settings/notifications
 *
 * The endpoint stays unavailable until notification preference
 * storage is added to the confirmed Prisma schema.
 */
export async function PATCH(): Promise<Response> {
  try {
    await requireKycUser();

    return createKycJsonResponse(
      {
        success: false,
        code: "SETTINGS_UPDATE_FAILED",
        message:
          "Notification preferences are not available yet.",
      },
      503,
    );
  } catch (error) {
    return handleSettingsRouteError(error);
  }
}

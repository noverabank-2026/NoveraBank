import {
  updateCustomerSettingsPreferences,
} from "@/lib/settings/service";
import {
  updateSettingsPreferencesSchema,
} from "@/lib/settings/validation";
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
 * PATCH /api/settings/preferences
 *
 * Updates only the existing CustomerProfile fields:
 * - preferredLanguage
 * - timezone
 */
export async function PATCH(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();

    const body = await request
      .json()
      .catch(() => null);

    const parsed =
      updateSettingsPreferencesSchema.safeParse(
        body,
      );

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Enter valid preference information.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const result =
      await updateCustomerSettingsPreferences({
        userId: user.id,
        input: parsed.data,
      });

    return createKycJsonResponse(
      result,
      200,
    );
  } catch (error) {
    return handleSettingsRouteError(error);
  }
}

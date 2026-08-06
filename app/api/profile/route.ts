import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getCustomerProfile,
} from "@/lib/profile/service";
import {
  ProfileError,
} from "@/lib/profile/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function handleProfileRouteError(error: unknown): Response {
  if (error instanceof ProfileError) {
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

/**
 * GET /api/profile
 *
 * Returns the complete profile of the currently authenticated customer.
 *
 * The response includes:
 * - identity information;
 * - customer profile information;
 * - primary residential address;
 * - primary Novera account;
 * - KYC status;
 * - security status.
 */
export async function GET(): Promise<Response> {
  try {
    const authenticatedUser = await requireKycUser();

    const result = await getCustomerProfile(
      authenticatedUser.id,
    );

    return createKycJsonResponse(result, 200);
  } catch (error) {
    return handleProfileRouteError(error);
  }
}
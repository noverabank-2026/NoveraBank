import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  updateProfileAddress,
} from "@/lib/profile/service";
import {
  ProfileError,
} from "@/lib/profile/types";
import {
  updateProfileAddressSchema,
} from "@/lib/profile/validation";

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

function handleProfileAddressError(error: unknown): Response {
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

async function updateAddress(request: Request): Promise<Response> {
  try {
    const authenticatedUser = await requireKycUser();

    const body = await request.json().catch(() => null);
    const parsed = updateProfileAddressSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Please correct the highlighted address fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const result = await updateProfileAddress({
      userId: authenticatedUser.id,
      input: parsed.data,
      ipAddress: getRequestIpAddress(request),
      userAgent: getRequestUserAgent(request),
    });

    return createKycJsonResponse(result, 200);
  } catch (error) {
    return handleProfileAddressError(error);
  }
}

/**
 * PATCH /api/profile/address
 *
 * Updates the authenticated customer's residential address.
 *
 * The service updates:
 * - CustomerProfile address fields;
 * - the primary Address record;
 * - profile audit history.
 *
 * Address verification is reset after a change.
 */
export async function PATCH(request: Request): Promise<Response> {
  return updateAddress(request);
}

/**
 * PUT /api/profile/address
 *
 * Supported as an alias for clients using PUT semantics.
 */
export async function PUT(request: Request): Promise<Response> {
  return updateAddress(request);
}
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  verifyPhoneCode,
} from "@/lib/profile/phone-verification";
import {
  ProfileError,
} from "@/lib/profile/types";
import {
  verifyProfileCodeSchema,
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

function handleProfilePhoneVerificationError(
  error: unknown,
): Response {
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
 * POST /api/profile/verify-phone
 *
 * Verifies the latest pending phone verification code for the
 * currently authenticated customer.
 *
 * The verification service:
 * - checks that a pending code exists;
 * - checks the expiration date;
 * - enforces the maximum number of attempts;
 * - compares the submitted code with the stored hash;
 * - marks the phone verification record as completed;
 * - updates User.phoneVerifiedAt;
 * - writes the profile audit event.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const authenticatedUser = await requireKycUser();

    const body = await request.json().catch(() => null);
    const parsed = verifyProfileCodeSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Enter the valid six-digit verification code.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const result = await verifyPhoneCode({
      userId: authenticatedUser.id,
      code: parsed.data.code,
      ipAddress: getRequestIpAddress(request),
      userAgent: getRequestUserAgent(request),
    });

    return createKycJsonResponse(
      {
        success: true,
        phone: result.phone,
        verifiedAt: result.verifiedAt.toISOString(),
        message: "Your phone number has been verified successfully.",
      },
      200,
    );
  } catch (error) {
    return handleProfilePhoneVerificationError(error);
  }
}
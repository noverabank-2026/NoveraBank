import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  sendProfileEmailVerification,
} from "@/lib/mail/profile";
import {
  updateProfileContact,
} from "@/lib/profile/service";
import {
  ProfileError,
} from "@/lib/profile/types";
import {
  updateProfileContactSchema,
} from "@/lib/profile/validation";
import { prisma } from "@/lib/prisma";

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

function handleProfileContactError(error: unknown): Response {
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

async function updateContact(request: Request): Promise<Response> {
  try {
    const authenticatedUser = await requireKycUser();

    const body = await request.json().catch(() => null);
    const parsed = updateProfileContactSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Please correct the highlighted contact fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const currentUser = await prisma.user.findUnique({
      where: {
        id: authenticatedUser.id,
      },
      select: {
        id: true,
        firstName: true,
        email: true,
      },
    });

    if (!currentUser) {
      throw new ProfileError(
        "USER_NOT_FOUND",
        "The customer account was not found.",
        404,
      );
    }

    const result = await updateProfileContact({
      userId: authenticatedUser.id,
      input: parsed.data,
      ipAddress: getRequestIpAddress(request),
      userAgent: getRequestUserAgent(request),
    });

    let emailDelivery:
      | {
          attempted: boolean;
          success: boolean;
          error?: string;
        }
      | undefined;

    if (
      result.emailVerificationRequired &&
      result.emailVerificationCode
    ) {
      const mailResult = await sendProfileEmailVerification({
        to: result.contact.email,
        firstName: currentUser.firstName,
        verificationCode: result.emailVerificationCode,
        expiresInMinutes: 10,
      });

      emailDelivery = {
        attempted: true,
        success: mailResult.success,
        ...(mailResult.error
          ? {
              error: mailResult.error,
            }
          : {}),
      };
    }

    /*
     * Never expose verification codes in production API responses.
     *
     * The phone verification code must be delivered by the SMS provider
     * when that integration is added. In development only, the code is
     * returned to make local testing possible.
     */
    const developmentPhoneCode =
      process.env.NODE_ENV !== "production"
        ? result.phoneVerificationCode
        : undefined;

    const responseBody = {
      success: true,
      contact: result.contact,
      emailVerificationRequired:
        result.emailVerificationRequired,
      phoneVerificationRequired:
        result.phoneVerificationRequired,
      message: result.message,
      ...(result.emailVerificationExpiresAt
        ? {
            emailVerificationExpiresAt:
              result.emailVerificationExpiresAt,
          }
        : {}),
      ...(result.phoneVerificationExpiresAt
        ? {
            phoneVerificationExpiresAt:
              result.phoneVerificationExpiresAt,
          }
        : {}),
      ...(emailDelivery
        ? {
            emailDelivery,
          }
        : {}),
      ...(developmentPhoneCode
        ? {
            developmentPhoneVerificationCode:
              developmentPhoneCode,
          }
        : {}),
    };

    const status =
      emailDelivery && !emailDelivery.success ? 202 : 200;

    return createKycJsonResponse(responseBody, status);
  } catch (error) {
    return handleProfileContactError(error);
  }
}

/**
 * PATCH /api/profile/contact
 *
 * Updates the authenticated customer's email address and/or phone number.
 * Email changes require verification before the new email is persisted.
 * Phone changes clear phone verification until the OTP is confirmed.
 */
export async function PATCH(request: Request): Promise<Response> {
  return updateContact(request);
}

/**
 * PUT /api/profile/contact
 *
 * Supported as an alias for clients using PUT semantics.
 */
export async function PUT(request: Request): Promise<Response> {
  return updateContact(request);
}
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  sendProfilePasswordChanged,
} from "@/lib/mail/profile";
import {
  changeProfilePassword,
} from "@/lib/profile/service";
import {
  ProfileError,
} from "@/lib/profile/types";
import {
  changeProfilePasswordSchema,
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

function getCurrentSessionId(request: Request): string | null {
  return (
    request.headers.get("x-session-id")?.trim() ||
    null
  );
}

function handleProfilePasswordError(error: unknown): Response {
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

async function updatePassword(request: Request): Promise<Response> {
  try {
    const authenticatedUser = await requireKycUser();

    const body = await request.json().catch(() => null);
    const parsed = changeProfilePasswordSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Please correct the highlighted password fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        id: authenticatedUser.id,
      },
      select: {
        id: true,
        firstName: true,
        email: true,
      },
    });

    if (!user) {
      throw new ProfileError(
        "USER_NOT_FOUND",
        "The customer account was not found.",
        404,
      );
    }

    const result = await changeProfilePassword({
      userId: authenticatedUser.id,
      input: parsed.data,
      currentSessionId: getCurrentSessionId(request),
      ipAddress: getRequestIpAddress(request),
      userAgent: getRequestUserAgent(request),
    });

    const mailResult = await sendProfilePasswordChanged({
      to: user.email,
      firstName: user.firstName,
      changedAt: result.passwordChangedAt,
    });

    return createKycJsonResponse(
      {
        ...result,
        notificationEmail: {
          attempted: true,
          success: mailResult.success,
          ...(mailResult.error
            ? {
                error: mailResult.error,
              }
            : {}),
        },
      },
      mailResult.success ? 200 : 202,
    );
  } catch (error) {
    return handleProfilePasswordError(error);
  }
}

/**
 * PATCH /api/profile/password
 *
 * Changes the password of the currently authenticated customer.
 *
 * The service:
 * - verifies the current password;
 * - validates the new password;
 * - prevents reuse of the current password;
 * - updates passwordChangedAt;
 * - resets failed login attempts;
 * - revokes other active sessions;
 * - writes a profile audit event.
 *
 * A security notification email is sent after the password has changed.
 */
export async function PATCH(request: Request): Promise<Response> {
  return updatePassword(request);
}

/**
 * PUT /api/profile/password
 *
 * Supported as an alias for clients using PUT semantics.
 */
export async function PUT(request: Request): Promise<Response> {
  return updatePassword(request);
}
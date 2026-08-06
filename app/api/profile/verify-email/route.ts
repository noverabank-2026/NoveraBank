import { createHash, timingSafeEqual } from "node:crypto";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  sendProfileEmailChanged,
  type ProfileMailResult,
} from "@/lib/mail/profile";
import {
  recordEmailVerifiedAudit,
} from "@/lib/profile/audit";
import {
  ProfileError,
} from "@/lib/profile/types";
import {
  verifyProfileCodeSchema,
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

function hashVerificationCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

function securelyCompareHash(
  expectedHash: string,
  receivedHash: string,
): boolean {
  const expected = Buffer.from(expectedHash, "utf8");
  const received = Buffer.from(receivedHash, "utf8");

  if (expected.length !== received.length) {
    return false;
  }

  return timingSafeEqual(expected, received);
}

function handleProfileEmailVerificationError(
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
 * POST /api/profile/verify-email
 *
 * Verifies the latest pending email change request for the authenticated
 * customer and then updates the User email address atomically.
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

    const pendingRequest =
      await prisma.emailChangeRequest.findFirst({
        where: {
          userId: authenticatedUser.id,
          verifiedAt: null,
        },
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          userId: true,
          newEmail: true,
          codeHash: true,
          expiresAt: true,
          verifiedAt: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              firstName: true,
              email: true,
              normalizedEmail: true,
            },
          },
        },
      });

    if (!pendingRequest) {
      throw new ProfileError(
        "EMAIL_CHANGE_NOT_FOUND",
        "No pending email change request was found.",
        404,
      );
    }

    if (pendingRequest.verifiedAt) {
      throw new ProfileError(
        "INVALID_VERIFICATION_CODE",
        "This email verification request has already been completed.",
        409,
      );
    }

    if (pendingRequest.expiresAt.getTime() <= Date.now()) {
      throw new ProfileError(
        "VERIFICATION_CODE_EXPIRED",
        "The verification code has expired. Request a new code.",
        410,
      );
    }

    const receivedHash = hashVerificationCode(parsed.data.code);

    if (
      !securelyCompareHash(
        pendingRequest.codeHash,
        receivedHash,
      )
    ) {
      throw new ProfileError(
        "INVALID_VERIFICATION_CODE",
        "The verification code is incorrect.",
        422,
      );
    }

    const normalizedNewEmail = pendingRequest.newEmail
      .trim()
      .toLowerCase();

    const emailOwner = await prisma.user.findFirst({
      where: {
        normalizedEmail: normalizedNewEmail,
        id: {
          not: authenticatedUser.id,
        },
      },
      select: {
        id: true,
      },
    });

    if (emailOwner) {
      throw new ProfileError(
        "EMAIL_ALREADY_IN_USE",
        "This email address is already associated with another account.",
        409,
      );
    }

    const verifiedAt = new Date();
    const previousEmail = pendingRequest.user.email;

    const updatedUser = await prisma.$transaction(
      async (transaction) => {
        const updated = await transaction.user.update({
          where: {
            id: authenticatedUser.id,
          },
          data: {
            email: pendingRequest.newEmail.trim(),
            normalizedEmail: normalizedNewEmail,
            emailVerifiedAt: verifiedAt,
          },
          select: {
            id: true,
            firstName: true,
            email: true,
            emailVerifiedAt: true,
          },
        });

        await transaction.emailChangeRequest.update({
          where: {
            id: pendingRequest.id,
          },
          data: {
            verifiedAt,
          },
        });

        await transaction.emailChangeRequest.deleteMany({
          where: {
            userId: authenticatedUser.id,
            id: {
              not: pendingRequest.id,
            },
            verifiedAt: null,
          },
        });

        await recordEmailVerifiedAudit({
          userId: authenticatedUser.id,
          email: updated.email,
          ipAddress: getRequestIpAddress(request),
          userAgent: getRequestUserAgent(request),
          client: transaction,
        });

        return updated;
      },
    );

    const previousEmailNotificationPromise: Promise<ProfileMailResult> =
      previousEmail !== updatedUser.email
        ? sendProfileEmailChanged({
            to: previousEmail,
            firstName: updatedUser.firstName,
            newEmail: updatedUser.email,
            changedAt: verifiedAt,
          })
        : Promise.resolve<ProfileMailResult>({
            success: true,
          });

    const [newEmailNotification, previousEmailNotification] =
      await Promise.all([
        sendProfileEmailChanged({
          to: updatedUser.email,
          firstName: updatedUser.firstName,
          newEmail: updatedUser.email,
          changedAt: verifiedAt,
        }),
        previousEmailNotificationPromise,
      ]);

    return createKycJsonResponse(
      {
        success: true,
        verifiedAt: verifiedAt.toISOString(),
        email: updatedUser.email,
        message: "Your new email address has been verified successfully.",
        notifications: {
          newEmail: {
            attempted: true,
            success: newEmailNotification.success,
            ...(newEmailNotification.error
              ? {
                  error: newEmailNotification.error,
                }
              : {}),
          },
          previousEmail: {
            attempted: previousEmail !== updatedUser.email,
            success: previousEmailNotification.success,
            ...(previousEmailNotification.error
              ? {
                  error: previousEmailNotification.error,
                }
              : {}),
          },
        },
      },
      newEmailNotification.success &&
        previousEmailNotification.success
        ? 200
        : 202,
    );
  } catch (error) {
    return handleProfileEmailVerificationError(error);
  }
}
import { createHash } from "node:crypto";

import {
  SessionStatus,
  UserStatus,
} from "@prisma/client";
import { cookies } from "next/headers";

import {
  getPermissionsForRole,
  isAdminRole,
} from "@/lib/admin/permissions";
import type {
  AdminSessionResult,
} from "@/lib/admin/types";
import { prisma } from "@/lib/prisma";

const DEFAULT_ADMIN_SESSION_COOKIE_NAME =
  "novera_admin_session";

/**
 * Returns the cookie name reserved exclusively for the Admin area.
 *
 * Customer session:
 * - novera_session
 *
 * Admin session:
 * - novera_admin_session
 */
function getAdminSessionCookieName(): string {
  return (
    process.env.ADMIN_SESSION_COOKIE_NAME?.trim() ||
    DEFAULT_ADMIN_SESSION_COOKIE_NAME
  );
}

function hashToken(value: string): string {
  return createHash("sha256")
    .update(value)
    .digest("hex");
}

/**
 * Reads and validates the current Novera Admin session.
 *
 * This function never redirects. It returns a typed authentication result.
 * Route protection and redirects are handled by lib/admin/require-admin.ts.
 */
export async function getAdminSession(): Promise<AdminSessionResult> {
  const cookieStore = await cookies();

  const rawToken = cookieStore.get(
    getAdminSessionCookieName(),
  )?.value;

  if (!rawToken) {
    return {
      authenticated: false,
      reason: "MISSING_TOKEN",
    };
  }

  const tokenHash = hashToken(rawToken);
  const now = new Date();

  try {
    const session = await prisma.session.findUnique({
      where: {
        tokenHash,
      },
      select: {
        id: true,
        status: true,
        expiresAt: true,
        lastSeenAt: true,

        user: {
          select: {
            id: true,
            publicId: true,
            firstName: true,
            middleName: true,
            lastName: true,
            email: true,
            phone: true,
            role: true,
            status: true,
            countryCode: true,
            deletedAt: true,

            profile: {
              select: {
                avatarPath: true,
              },
            },
          },
        },
      },
    });

    if (!session) {
      return {
        authenticated: false,
        reason: "SESSION_NOT_FOUND",
      };
    }

    if (session.status === SessionStatus.REVOKED) {
      return {
        authenticated: false,
        reason: "SESSION_REVOKED",
      };
    }

    if (
      session.status === SessionStatus.EXPIRED ||
      session.expiresAt.getTime() <= now.getTime()
    ) {
      if (session.status === SessionStatus.ACTIVE) {
        void prisma.session
          .update({
            where: {
              id: session.id,
            },
            data: {
              status: SessionStatus.EXPIRED,
              revokedAt: now,
              revokeReason:
                "Administrative session expired.",
              lastSeenAt: now,
            },
          })
          .catch((error: unknown) => {
            console.error(
              "[ADMIN_SESSION_EXPIRE_UPDATE_ERROR]",
              error instanceof Error
                ? error.message
                : error,
            );
          });
      }

      return {
        authenticated: false,
        reason: "SESSION_EXPIRED",
      };
    }

    if (session.status !== SessionStatus.ACTIVE) {
      return {
        authenticated: false,
        reason: "SESSION_REVOKED",
      };
    }

    if (!session.user) {
      return {
        authenticated: false,
        reason: "USER_NOT_FOUND",
      };
    }

    if (session.user.deletedAt) {
      return {
        authenticated: false,
        reason: "USER_DELETED",
      };
    }

    if (!isAdminRole(session.user.role)) {
      return {
        authenticated: false,
        reason: "INVALID_ROLE",
      };
    }

    /**
     * Administrative accounts must be fully active.
     *
     * Unlike customer accounts, an Admin account must not access
     * the protected workspace while PENDING_KYC or under any other
     * restricted status.
     */
    if (session.user.status !== UserStatus.ACTIVE) {
      return {
        authenticated: false,
        reason: "ACCOUNT_RESTRICTED",
      };
    }

    /**
     * Refresh lastSeenAt without delaying page rendering.
     * A failure here must not invalidate an otherwise valid session.
     */
    void prisma.session
      .update({
        where: {
          id: session.id,
        },
        data: {
          lastSeenAt: now,
        },
      })
      .catch((error: unknown) => {
        console.error(
          "[ADMIN_SESSION_TOUCH_ERROR]",
          error instanceof Error
            ? error.message
            : error,
        );
      });

    return {
      authenticated: true,

      session: {
        sessionId: session.id,
        expiresAt: session.expiresAt,
        lastSeenAt: now,

        permissions: getPermissionsForRole(
          session.user.role,
        ),

        user: {
          id: session.user.id,
          publicId: session.user.publicId,
          firstName: session.user.firstName,
          middleName: session.user.middleName,
          lastName: session.user.lastName,
          email: session.user.email,
          phone: session.user.phone,
          role: session.user.role,
          status: session.user.status,
          countryCode: session.user.countryCode,
          avatarUrl:
            session.user.profile?.avatarPath ?? null,
        },
      },
    };
  } catch (error: unknown) {
    console.error(
      "[ADMIN_SESSION_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack:
              process.env.NODE_ENV === "development"
                ? error.stack
                : undefined,
          }
        : error,
    );

    return {
      authenticated: false,
      reason: "DATABASE_ERROR",
    };
  }
}
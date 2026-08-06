import "server-only";

import { createHash } from "node:crypto";

import {
  SessionStatus,
  UserRole,
  UserStatus,
} from "@prisma/client";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";

/* =========================================================
 * CONFIGURATION
 * ======================================================= */

const DEFAULT_SESSION_COOKIE_NAME =
  "novera_session";

const DEFAULT_SESSION_TOUCH_INTERVAL_MINUTES =
  5;

const DEFAULT_SESSION_COOKIE_PATH = "/";

/* =========================================================
 * PUBLIC TYPES
 * ======================================================= */

export type AuthenticatedUser = {
  id: string;
  publicId: string;

  firstName: string;
  middleName: string | null;
  lastName: string;

  email: string;
  normalizedEmail: string;

  phone: string | null;
  phoneCountryCode: string | null;

  role: UserRole;
  status: UserStatus;

  preferredLanguage: string;
  timezone: string;
  countryCode: string;

  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;

  twoFactorEnabled: boolean;
  lastLoginAt: Date | null;

  createdAt: Date;
  updatedAt: Date;
};

export type AuthenticatedSession = {
  id: string;
  userId: string;

  status: SessionStatus;

  deviceId: string | null;
  ipAddress: string | null;
  userAgent: string | null;

  lastSeenAt: Date;
  expiresAt: Date;
  createdAt: Date;

  user: AuthenticatedUser;
};

export type SessionValidationFailureReason =
  | "MISSING_TOKEN"
  | "SESSION_NOT_FOUND"
  | "SESSION_REVOKED"
  | "SESSION_EXPIRED"
  | "USER_DELETED"
  | "EMAIL_NOT_VERIFIED"
  | "ACCOUNT_RESTRICTED"
  | "INVALID_ROLE"
  | "DATABASE_ERROR";

export type SessionValidationSuccess = {
  authenticated: true;
  session: AuthenticatedSession;
  user: AuthenticatedUser;
};

export type SessionValidationFailure = {
  authenticated: false;
  reason: SessionValidationFailureReason;
};

export type SessionValidationResult =
  | SessionValidationSuccess
  | SessionValidationFailure;

export type ValidateSessionOptions = {
  /**
   * Updates Session.lastSeenAt when the previous activity is old enough.
   *
   * Enabled by default.
   */
  touch?: boolean;

  /**
   * Minimum delay before updating Session.lastSeenAt again.
   */
  touchIntervalMinutes?: number;

  /**
   * Requires the user to have a verified email address.
   *
   * Enabled by default.
   */
  requireVerifiedEmail?: boolean;

  /**
   * Defines the user statuses accepted for this validation.
   *
   * By default, ACTIVE and PENDING_KYC are accepted.
   */
  allowedStatuses?: readonly UserStatus[];

  /**
   * Restricts access to specific roles.
   *
   * When omitted, every authenticated role is accepted.
   */
  allowedRoles?: readonly UserRole[];
};

export type RequireSessionOptions =
  ValidateSessionOptions & {
    /**
     * Error message returned when authentication is required.
     */
    unauthenticatedMessage?: string;

    /**
     * Error message returned when the authenticated account
     * does not have the required permissions.
     */
    forbiddenMessage?: string;
  };

export type SessionCookieConfiguration = {
  name: string;
  path: string;
  httpOnly: true;
  secure: boolean;
  sameSite: "lax";
  priority: "high";
};

/* =========================================================
 * AUTH ERROR
 * ======================================================= */

export class AuthSessionError extends Error {
  readonly statusCode: 401 | 403;
  readonly code:
    | "UNAUTHENTICATED"
    | "FORBIDDEN";
  readonly reason:
    SessionValidationFailureReason;

  constructor({
    message,
    statusCode,
    code,
    reason,
  }: {
    message: string;
    statusCode: 401 | 403;
    code:
      | "UNAUTHENTICATED"
      | "FORBIDDEN";
    reason:
      SessionValidationFailureReason;
  }) {
    super(message);

    this.name = "AuthSessionError";
    this.statusCode = statusCode;
    this.code = code;
    this.reason = reason;
  }
}

/* =========================================================
 * ENVIRONMENT HELPERS
 * ======================================================= */

function getPositiveIntegerEnvironmentValue({
  name,
  fallback,
  minimum,
  maximum,
}: {
  name: string;
  fallback: number;
  minimum: number;
  maximum: number;
}): number {
  const rawValue =
    process.env[name]?.trim();

  if (!rawValue) {
    return fallback;
  }

  const parsedValue =
    Number.parseInt(rawValue, 10);

  if (!Number.isFinite(parsedValue)) {
    return fallback;
  }

  return Math.min(
    Math.max(parsedValue, minimum),
    maximum,
  );
}

export function getSessionCookieName(): string {
  return (
    process.env
      .SESSION_COOKIE_NAME?.trim() ||
    DEFAULT_SESSION_COOKIE_NAME
  );
}

function getDefaultTouchIntervalMinutes(): number {
  return getPositiveIntegerEnvironmentValue({
    name:
      "SESSION_TOUCH_INTERVAL_MINUTES",
    fallback:
      DEFAULT_SESSION_TOUCH_INTERVAL_MINUTES,
    minimum: 1,
    maximum: 1_440,
  });
}

/* =========================================================
 * COOKIE HELPERS
 * ======================================================= */

export function getSessionCookieConfiguration(): SessionCookieConfiguration {
  return {
    name: getSessionCookieName(),
    path:
      DEFAULT_SESSION_COOKIE_PATH,
    httpOnly: true,
    secure:
      process.env.NODE_ENV ===
      "production",
    sameSite: "lax",
    priority: "high",
  };
}

/**
 * Returns the raw session token stored in the HTTP-only cookie.
 *
 * When a NextRequest is supplied, its cookies are used.
 * Otherwise, the Next.js server cookie store is used.
 */
export async function getRawSessionToken(
  request?: NextRequest,
): Promise<string | null> {
  const cookieName =
    getSessionCookieName();

  /*
   * API route handlers should pass their NextRequest so the
   * session cookie is read directly from the incoming request.
   */
  if (request) {
    const requestToken =
      normalizeSessionToken(
        request.cookies.get(
          cookieName,
        )?.value,
      );

    if (requestToken) {
      return requestToken;
    }
  }

  /*
   * Fallback for Server Components, layouts, server actions,
   * and route handlers that do not pass a NextRequest.
   */
  const cookieStore =
    await cookies();

  return normalizeSessionToken(
    cookieStore.get(
      cookieName,
    )?.value,
  );
}

/* =========================================================
 * TOKEN HELPERS
 * ======================================================= */

function normalizeSessionToken(
  value: string | null | undefined,
): string | null {
  const normalized =
    value?.trim() ?? "";

  if (!normalized) {
    return null;
  }

  /*
   * Login tokens are generated using 48 random bytes encoded
   * with base64url. This conservative length validation rejects
   * clearly malformed cookie values without exposing details.
   */
  if (
    normalized.length < 32 ||
    normalized.length > 512
  ) {
    return null;
  }

  return normalized;
}

export function hashSessionToken(
  rawToken: string,
): string {
  return createHash("sha256")
    .update(rawToken)
    .digest("hex");
}

/* =========================================================
 * DATE HELPERS
 * ======================================================= */

function subtractMinutes(
  date: Date,
  minutes: number,
): Date {
  return new Date(
    date.getTime() -
      minutes * 60 * 1_000,
  );
}

/* =========================================================
 * ROLE AND STATUS HELPERS
 * ======================================================= */

export const CUSTOMER_ACTIVE_STATUSES =
  [
    UserStatus.ACTIVE,
    UserStatus.PENDING_KYC,
  ] as const;

export const STAFF_ROLES = [
  UserRole.ADMIN,
  UserRole.SUPPORT,
  UserRole.COMPLIANCE,
  UserRole.RISK,
  UserRole.FINANCE,
  UserRole.OPERATIONS,
  UserRole.AUDITOR,
  UserRole.SUPER_ADMIN,
] as const;

export function isCustomerRole(
  role: UserRole,
): boolean {
  return role === UserRole.CUSTOMER;
}

export function isStaffRole(
  role: UserRole,
): boolean {
  return (
    role !== UserRole.CUSTOMER
  );
}

export function isSuperAdminRole(
  role: UserRole,
): boolean {
  return (
    role === UserRole.SUPER_ADMIN
  );
}

export function isUserStatusAllowed({
  status,
  allowedStatuses,
}: {
  status: UserStatus;
  allowedStatuses:
    readonly UserStatus[];
}): boolean {
  return allowedStatuses.includes(
    status,
  );
}

export function isUserRoleAllowed({
  role,
  allowedRoles,
}: {
  role: UserRole;
  allowedRoles:
    readonly UserRole[];
}): boolean {
  return allowedRoles.includes(
    role,
  );
}

/* =========================================================
 * DATABASE SESSION SELECT
 * ======================================================= */

const sessionSelect = {
  id: true,
  userId: true,
  status: true,
  deviceId: true,
  ipAddress: true,
  userAgent: true,
  lastSeenAt: true,
  expiresAt: true,
  createdAt: true,

  user: {
    select: {
      id: true,
      publicId: true,

      firstName: true,
      middleName: true,
      lastName: true,

      email: true,
      normalizedEmail: true,

      phone: true,
      phoneCountryCode: true,

      role: true,
      status: true,

      preferredLanguage: true,
      timezone: true,
      countryCode: true,

      emailVerifiedAt: true,
      phoneVerifiedAt: true,

      twoFactorEnabled: true,
      lastLoginAt: true,

      createdAt: true,
      updatedAt: true,
      deletedAt: true,
    },
  },
} as const;

/* =========================================================
 * SESSION DATABASE OPERATIONS
 * ======================================================= */

async function markSessionAsExpired({
  sessionId,
  now,
}: {
  sessionId: string;
  now: Date;
}): Promise<void> {
  try {
    await prisma.session.updateMany({
      where: {
        id: sessionId,
        status:
          SessionStatus.ACTIVE,
      },

      data: {
        status:
          SessionStatus.EXPIRED,
        revokedAt: now,
        revokeReason:
          "Session expired automatically.",
        lastSeenAt: now,
      },
    });
  } catch (error: unknown) {
    console.error(
      "[AUTH_SESSION_EXPIRE_ERROR]",
      error instanceof Error
        ? error.message
        : error,
    );
  }
}

async function revokeSessionForDeletedUser({
  sessionId,
  now,
}: {
  sessionId: string;
  now: Date;
}): Promise<void> {
  try {
    await prisma.session.updateMany({
      where: {
        id: sessionId,
        status:
          SessionStatus.ACTIVE,
      },

      data: {
        status:
          SessionStatus.REVOKED,
        revokedAt: now,
        revokeReason:
          "Session revoked because the user account was deleted.",
        lastSeenAt: now,
      },
    });
  } catch (error: unknown) {
    console.error(
      "[AUTH_DELETED_USER_SESSION_REVOKE_ERROR]",
      error instanceof Error
        ? error.message
        : error,
    );
  }
}

async function touchSession({
  sessionId,
  now,
  lastSeenAt,
  touchIntervalMinutes,
}: {
  sessionId: string;
  now: Date;
  lastSeenAt: Date;
  touchIntervalMinutes: number;
}): Promise<Date> {
  const touchThreshold =
    subtractMinutes(
      now,
      touchIntervalMinutes,
    );

  if (
    lastSeenAt.getTime() >
    touchThreshold.getTime()
  ) {
    return lastSeenAt;
  }

  try {
    const updateResult =
      await prisma.session.updateMany({
        where: {
          id: sessionId,
          status:
            SessionStatus.ACTIVE,

          expiresAt: {
            gt: now,
          },

          lastSeenAt: {
            lte: touchThreshold,
          },
        },

        data: {
          lastSeenAt: now,
        },
      });

    if (updateResult.count > 0) {
      return now;
    }
  } catch (error: unknown) {
    /*
     * A lastSeenAt update failure must not invalidate an otherwise
     * valid session.
     */
    console.error(
      "[AUTH_SESSION_TOUCH_ERROR]",
      error instanceof Error
        ? error.message
        : error,
    );
  }

  return lastSeenAt;
}

/* =========================================================
 * SESSION VALIDATION
 * ======================================================= */

/**
 * Validates a raw session token.
 *
 * The database stores only the SHA-256 hash. The raw token must
 * never be saved in the database or logged.
 */
export async function validateSessionToken(
  rawToken: string | null | undefined,
  options: ValidateSessionOptions = {},
): Promise<SessionValidationResult> {
  const normalizedToken =
    normalizeSessionToken(
      rawToken,
    );

  if (!normalizedToken) {
    return {
      authenticated: false,
      reason: "MISSING_TOKEN",
    };
  }

  const now = new Date();

  const touch =
    options.touch ?? true;

  const touchIntervalMinutes =
    options.touchIntervalMinutes ??
    getDefaultTouchIntervalMinutes();

  const requireVerifiedEmail =
    options.requireVerifiedEmail ??
    true;

  const allowedStatuses =
    options.allowedStatuses ??
    CUSTOMER_ACTIVE_STATUSES;

  try {
    const tokenHash =
      hashSessionToken(
        normalizedToken,
      );

    const databaseSession =
      await prisma.session.findUnique({
        where: {
          tokenHash,
        },

        select: sessionSelect,
      });

    if (!databaseSession) {
      return {
        authenticated: false,
        reason:
          "SESSION_NOT_FOUND",
      };
    }

    if (
      databaseSession.status ===
      SessionStatus.REVOKED
    ) {
      return {
        authenticated: false,
        reason:
          "SESSION_REVOKED",
      };
    }

    if (
      databaseSession.status ===
        SessionStatus.EXPIRED ||
      databaseSession.expiresAt.getTime() <=
        now.getTime()
    ) {
      if (
        databaseSession.status ===
        SessionStatus.ACTIVE
      ) {
        await markSessionAsExpired({
          sessionId:
            databaseSession.id,
          now,
        });
      }

      return {
        authenticated: false,
        reason:
          "SESSION_EXPIRED",
      };
    }

    if (
      databaseSession.user.deletedAt
    ) {
      await revokeSessionForDeletedUser({
        sessionId:
          databaseSession.id,
        now,
      });

      return {
        authenticated: false,
        reason: "USER_DELETED",
      };
    }

    if (
      requireVerifiedEmail &&
      !databaseSession.user
        .emailVerifiedAt
    ) {
      return {
        authenticated: false,
        reason:
          "EMAIL_NOT_VERIFIED",
      };
    }

    if (
      !isUserStatusAllowed({
        status:
          databaseSession.user
            .status,
        allowedStatuses,
      })
    ) {
      return {
        authenticated: false,
        reason:
          "ACCOUNT_RESTRICTED",
      };
    }

    if (
      options.allowedRoles &&
      options.allowedRoles.length > 0 &&
      !isUserRoleAllowed({
        role:
          databaseSession.user.role,
        allowedRoles:
          options.allowedRoles,
      })
    ) {
      return {
        authenticated: false,
        reason: "INVALID_ROLE",
      };
    }

    let effectiveLastSeenAt =
      databaseSession.lastSeenAt;

    if (touch) {
      effectiveLastSeenAt =
        await touchSession({
          sessionId:
            databaseSession.id,
          now,
          lastSeenAt:
            databaseSession.lastSeenAt,
          touchIntervalMinutes:
            Math.max(
              1,
              touchIntervalMinutes,
            ),
        });
    }

    const authenticatedUser: AuthenticatedUser =
      {
        id:
          databaseSession.user.id,

        publicId:
          databaseSession.user
            .publicId,

        firstName:
          databaseSession.user
            .firstName,

        middleName:
          databaseSession.user
            .middleName,

        lastName:
          databaseSession.user
            .lastName,

        email:
          databaseSession.user
            .email,

        normalizedEmail:
          databaseSession.user
            .normalizedEmail,

        phone:
          databaseSession.user
            .phone,

        phoneCountryCode:
          databaseSession.user
            .phoneCountryCode,

        role:
          databaseSession.user.role,

        status:
          databaseSession.user
            .status,

        preferredLanguage:
          databaseSession.user
            .preferredLanguage,

        timezone:
          databaseSession.user
            .timezone,

        countryCode:
          databaseSession.user
            .countryCode,

        emailVerifiedAt:
          databaseSession.user
            .emailVerifiedAt,

        phoneVerifiedAt:
          databaseSession.user
            .phoneVerifiedAt,

        twoFactorEnabled:
          databaseSession.user
            .twoFactorEnabled,

        lastLoginAt:
          databaseSession.user
            .lastLoginAt,

        createdAt:
          databaseSession.user
            .createdAt,

        updatedAt:
          databaseSession.user
            .updatedAt,
      };

    const authenticatedSession: AuthenticatedSession =
      {
        id:
          databaseSession.id,

        userId:
          databaseSession.userId,

        status:
          databaseSession.status,

        deviceId:
          databaseSession.deviceId,

        ipAddress:
          databaseSession.ipAddress,

        userAgent:
          databaseSession.userAgent,

        lastSeenAt:
          effectiveLastSeenAt,

        expiresAt:
          databaseSession.expiresAt,

        createdAt:
          databaseSession.createdAt,

        user:
          authenticatedUser,
      };

    return {
      authenticated: true,
      session:
        authenticatedSession,
      user: authenticatedUser,
    };
  } catch (error: unknown) {
    console.error(
      "[AUTH_SESSION_VALIDATION_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,

            stack:
              process.env.NODE_ENV ===
              "development"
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

/**
 * Reads and validates the current HTTP-only session cookie.
 */
export async function getCurrentSession(
  request?: NextRequest,
  options: ValidateSessionOptions = {},
): Promise<SessionValidationResult> {
  const rawToken =
    await getRawSessionToken(
      request,
    );

  return validateSessionToken(
    rawToken,
    options,
  );
}

/**
 * Returns the authenticated session or null.
 */
export async function getAuthenticatedSession(
  request?: NextRequest,
  options: ValidateSessionOptions = {},
): Promise<AuthenticatedSession | null> {
  const result =
    await getCurrentSession(
      request,
      options,
    );

  return result.authenticated
    ? result.session
    : null;
}

/**
 * Returns the authenticated user or null.
 */
export async function getCurrentUser(
  request?: NextRequest,
  options: ValidateSessionOptions = {},
): Promise<AuthenticatedUser | null> {
  const result =
    await getCurrentSession(
      request,
      options,
    );

  return result.authenticated
    ? result.user
    : null;
}

/* =========================================================
 * REQUIRED SESSION HELPERS
 * ======================================================= */

function isForbiddenFailure(
  reason: SessionValidationFailureReason,
): boolean {
  return (
    reason ===
      "EMAIL_NOT_VERIFIED" ||
    reason ===
      "ACCOUNT_RESTRICTED" ||
    reason === "INVALID_ROLE"
  );
}

/**
 * Requires a valid authenticated session.
 *
 * Throws AuthSessionError instead of redirecting so it can be used
 * safely in API routes, server actions and server components.
 */
export async function requireSession(
  request?: NextRequest,
  options: RequireSessionOptions = {},
): Promise<AuthenticatedSession> {
  const result =
    await getCurrentSession(
      request,
      options,
    );

  if (result.authenticated) {
    return result.session;
  }

  const forbidden =
    isForbiddenFailure(
      result.reason,
    );

  throw new AuthSessionError({
    statusCode: forbidden
      ? 403
      : 401,

    code: forbidden
      ? "FORBIDDEN"
      : "UNAUTHENTICATED",

    reason: result.reason,

    message: forbidden
      ? options.forbiddenMessage ??
        "You do not have permission to access this resource."
      : options.unauthenticatedMessage ??
        "Authentication is required to access this resource.",
  });
}

/**
 * Requires an authenticated customer account.
 *
 * Accepted customer statuses:
 * - ACTIVE
 * - PENDING_KYC
 */
export async function requireCustomerSession(
  request?: NextRequest,
  options: Omit<
    RequireSessionOptions,
    "allowedRoles" | "allowedStatuses"
  > = {},
): Promise<AuthenticatedSession> {
  return requireSession(request, {
    ...options,

    allowedRoles: [
      UserRole.CUSTOMER,
    ],

    allowedStatuses:
      CUSTOMER_ACTIVE_STATUSES,
  });
}

/**
 * Requires an active customer whose KYC access is complete enough
 * for normal banking dashboard operations.
 */
export async function requireActiveCustomerSession(
  request?: NextRequest,
  options: Omit<
    RequireSessionOptions,
    "allowedRoles" | "allowedStatuses"
  > = {},
): Promise<AuthenticatedSession> {
  return requireSession(request, {
    ...options,

    allowedRoles: [
      UserRole.CUSTOMER,
    ],

    allowedStatuses: [
      UserStatus.ACTIVE,
    ],

    forbiddenMessage:
      options.forbiddenMessage ??
      "Your account must be active before you can access this banking feature.",
  });
}

/**
 * Requires any authorized staff account.
 */
export async function requireStaffSession(
  request?: NextRequest,
  options: Omit<
    RequireSessionOptions,
    "allowedRoles" | "allowedStatuses"
  > = {},
): Promise<AuthenticatedSession> {
  return requireSession(request, {
    ...options,

    allowedRoles:
      STAFF_ROLES,

    allowedStatuses: [
      UserStatus.ACTIVE,
    ],

    forbiddenMessage:
      options.forbiddenMessage ??
      "You are not authorized to access the Novera Bank staff portal.",
  });
}

/**
 * Requires a SUPER_ADMIN account.
 */
export async function requireSuperAdminSession(
  request?: NextRequest,
  options: Omit<
    RequireSessionOptions,
    "allowedRoles" | "allowedStatuses"
  > = {},
): Promise<AuthenticatedSession> {
  return requireSession(request, {
    ...options,

    allowedRoles: [
      UserRole.SUPER_ADMIN,
    ],

    allowedStatuses: [
      UserStatus.ACTIVE,
    ],

    forbiddenMessage:
      options.forbiddenMessage ??
      "Super administrator access is required.",
  });
}

/* =========================================================
 * SESSION REVOCATION
 * ======================================================= */

/**
 * Revokes a session by its database ID.
 *
 * This function never accepts or logs the raw session token.
 */
export async function revokeSessionById({
  sessionId,
  reason = "Session revoked.",
}: {
  sessionId: string;
  reason?: string;
}): Promise<boolean> {
  const normalizedSessionId =
    sessionId.trim();

  if (!normalizedSessionId) {
    return false;
  }

  const now = new Date();

  const result =
    await prisma.session.updateMany({
      where: {
        id: normalizedSessionId,
        status:
          SessionStatus.ACTIVE,
      },

      data: {
        status:
          SessionStatus.REVOKED,
        revokedAt: now,
        revokeReason:
          reason
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 255) ||
          "Session revoked.",
        lastSeenAt: now,
      },
    });

  return result.count > 0;
}

/**
 * Revokes every active session belonging to a user.
 *
 * Useful after a password change, account compromise or security
 * action.
 */
export async function revokeAllUserSessions({
  userId,
  exceptSessionId,
  reason = "All user sessions were revoked.",
}: {
  userId: string;
  exceptSessionId?: string | null;
  reason?: string;
}): Promise<number> {
  const normalizedUserId =
    userId.trim();

  if (!normalizedUserId) {
    return 0;
  }

  const now = new Date();

  const result =
    await prisma.session.updateMany({
      where: {
        userId:
          normalizedUserId,

        status:
          SessionStatus.ACTIVE,

        ...(exceptSessionId
          ? {
              id: {
                not:
                  exceptSessionId,
              },
            }
          : {}),
      },

      data: {
        status:
          SessionStatus.REVOKED,
        revokedAt: now,
        revokeReason:
          reason
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 255) ||
          "All user sessions were revoked.",
        lastSeenAt: now,
      },
    });

  return result.count;
}
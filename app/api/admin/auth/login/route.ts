import {
  createHash,
  randomBytes,
} from "node:crypto";

import {
  DeviceStatus,
  LoginResult,
  Prisma,
  SessionStatus,
  UserRole,
  UserStatus,
} from "@prisma/client";
import { compare } from "bcryptjs";
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const RESPONSE_HEADERS = {
  "Cache-Control":
    "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
} satisfies HeadersInit;

const ADMIN_ROLES: readonly UserRole[] = [
  UserRole.ADMIN,
  UserRole.SUPER_ADMIN,
  UserRole.SUPPORT,
  UserRole.COMPLIANCE,
  UserRole.RISK,
  UserRole.FINANCE,
  UserRole.OPERATIONS,
  UserRole.AUDITOR,
];

const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email(
        "Enter a valid administrator email address.",
      )
      .max(
        320,
        "The email address is too long.",
      )
      .transform((value) =>
        value.toLowerCase(),
      ),

    password: z
      .string()
      .min(
        8,
        "Password must contain at least 8 characters.",
      )
      .max(
        128,
        "Password must not exceed 128 characters.",
      ),

    rememberMe: z
      .boolean()
      .optional()
      .default(false),
  })
  .strict();

type LoginResponse = {
  success: boolean;
  code?: string;
  message: string;
  redirectTo?: string;
};

function createResponse(
  body: LoginResponse,
  status: number,
): NextResponse<LoginResponse> {
  return NextResponse.json(
    body,
    {
      status,
      headers: RESPONSE_HEADERS,
    },
  );
}

function hashValue(
  value: string,
): string {
  return createHash("sha256")
    .update(value)
    .digest("hex");
}

function generateSessionToken(): string {
  return randomBytes(48).toString(
    "base64url",
  );
}

function getAdminSessionCookieName(): string {
  return (
    process.env
      .ADMIN_SESSION_COOKIE_NAME
      ?.trim() ||
    "novera_admin_session"
  );
}

function getClientIpAddress(
  request: NextRequest,
): string | null {
  const forwardedFor =
    request.headers.get(
      "x-forwarded-for",
    );

  const rawValue =
    request.headers.get(
      "cf-connecting-ip",
    ) ??
    request.headers.get(
      "x-real-ip",
    ) ??
    forwardedFor
      ?.split(",")[0]
      ?.trim() ??
    null;

  return rawValue
    ? rawValue.slice(0, 64)
    : null;
}

function getUserAgent(
  request: NextRequest,
): string | null {
  return (
    request.headers
      .get("user-agent")
      ?.slice(0, 2_000) ??
    null
  );
}

function createFingerprintHash(
  request: NextRequest,
): string {
  const source = [
    getUserAgent(request) ??
      "unknown-user-agent",
    request.headers.get(
      "accept-language",
    ) ??
      "unknown-language",
    request.headers.get(
      "sec-ch-ua-platform",
    ) ??
      "unknown-platform",
  ].join("|");

  return hashValue(source);
}

async function recordLoginAttempt({
  userId,
  email,
  result,
  request,
  failureReason,
}: {
  userId?: string | null;
  email: string;
  result: LoginResult;
  request: NextRequest;
  failureReason?: string | null;
}): Promise<void> {
  try {
    await prisma.loginHistory.create({
      data: {
        userId:
          userId ?? null,
        emailAttempted:
          email,
        result,
        ipAddress:
          getClientIpAddress(
            request,
          ),
        userAgent:
          getUserAgent(
            request,
          ),
        failureReason:
          failureReason
            ?.replace(/\s+/g, " ")
            .trim()
            .slice(0, 255) ??
          null,
      },
    });
  } catch (error: unknown) {
    console.error(
      "[ADMIN_LOGIN_HISTORY_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
          }
        : error,
    );
  }
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<LoginResponse>> {
  let rawBody: unknown;

  try {
    rawBody =
      await request.json();
  } catch {
    return createResponse(
      {
        success: false,
        code: "INVALID_JSON",
        message:
          "The request body must contain valid JSON.",
      },
      400,
    );
  }

  const parsed =
    loginSchema.safeParse(
      rawBody,
    );

  if (!parsed.success) {
    return createResponse(
      {
        success: false,
        code:
          "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]
            ?.message ??
          "Review the administrator login details.",
      },
      422,
    );
  }

  const {
    email,
    password,
    rememberMe,
  } = parsed.data;

  const now =
    new Date();

  const ipAddress =
    getClientIpAddress(
      request,
    );

  const userAgent =
    getUserAgent(
      request,
    );

  const rateLimitStart =
    new Date(
      now.getTime() -
        15 *
          60 *
          1_000,
    );

  try {
    const recentFailures =
      await prisma.loginHistory.count({
        where: {
          createdAt: {
            gte:
              rateLimitStart,
          },

          result: {
            in: [
              LoginResult.INVALID_CREDENTIALS,
              LoginResult.ACCOUNT_LOCKED,
              LoginResult.RATE_LIMITED,
            ],
          },

          OR: [
            {
              emailAttempted:
                email,
            },

            ...(ipAddress
              ? [
                  {
                    ipAddress,
                  },
                ]
              : []),
          ],
        },
      });

    if (
      recentFailures >= 10
    ) {
      await recordLoginAttempt({
        email,
        result:
          LoginResult.RATE_LIMITED,
        request,
        failureReason:
          "Too many recent administrator login attempts.",
      });

      return createResponse(
        {
          success: false,
          code:
            "RATE_LIMITED",
          message:
            "Too many sign-in attempts. Please wait 15 minutes and try again.",
        },
        429,
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          normalizedEmail:
            email,
        },

        select: {
          id: true,
          email: true,
          normalizedEmail:
            true,
          passwordHash:
            true,
          role: true,
          status: true,
          emailVerifiedAt:
            true,
          failedLoginAttempts:
            true,
          lockedUntil:
            true,
          deletedAt: true,
        },
      });

    const validPassword =
      user
        ? await compare(
            password,
            user.passwordHash,
          )
        : false;

    const hasAdminRole =
      user
        ? ADMIN_ROLES.includes(
            user.role,
          )
        : false;

    if (
      !user ||
      !validPassword ||
      !hasAdminRole
    ) {
      if (user) {
        await prisma.user.update({
          where: {
            id: user.id,
          },

          data: {
            failedLoginAttempts: {
              increment: 1,
            },
          },
        });
      }

      await recordLoginAttempt({
        userId:
          user?.id,
        email,
        result:
          LoginResult.INVALID_CREDENTIALS,
        request,
        failureReason:
          "Invalid credentials or unauthorized administrator role.",
      });

      return createResponse(
        {
          success: false,
          code:
            "INVALID_CREDENTIALS",
          message:
            "The email or password is incorrect.",
        },
        401,
      );
    }

    if (user.deletedAt) {
      await recordLoginAttempt({
        userId:
          user.id,
        email,
        result:
          LoginResult.INVALID_CREDENTIALS,
        request,
        failureReason:
          "The administrator account has been deleted.",
      });

      return createResponse(
        {
          success: false,
          code:
            "ACCOUNT_UNAVAILABLE",
          message:
            "This administrative account is unavailable.",
        },
        403,
      );
    }

    if (
      user.lockedUntil &&
      user.lockedUntil > now
    ) {
      await recordLoginAttempt({
        userId:
          user.id,
        email,
        result:
          LoginResult.ACCOUNT_LOCKED,
        request,
        failureReason:
          "The administrative account is temporarily locked.",
      });

      return createResponse(
        {
          success: false,
          code:
            "ACCOUNT_LOCKED",
          message:
            "This administrative account is temporarily locked.",
        },
        423,
      );
    }

    if (
      user.status !==
      UserStatus.ACTIVE
    ) {
      await recordLoginAttempt({
        userId:
          user.id,
        email,
        result:
          LoginResult.INVALID_CREDENTIALS,
        request,
        failureReason:
          "The administrative account is not active.",
      });

      return createResponse(
        {
          success: false,
          code:
            "ACCOUNT_NOT_ACTIVE",
          message:
            "This administrative account is not active.",
        },
        403,
      );
    }

    if (
      !user.emailVerifiedAt
    ) {
      await recordLoginAttempt({
        userId:
          user.id,
        email,
        result:
          LoginResult.INVALID_CREDENTIALS,
        request,
        failureReason:
          "The administrative email address is not verified.",
      });

      return createResponse(
        {
          success: false,
          code:
            "EMAIL_NOT_VERIFIED",
          message:
            "The administrative email address must be verified.",
        },
        403,
      );
    }

    const rawToken =
      generateSessionToken();

    const tokenHash =
      hashValue(
        rawToken,
      );

    const fingerprintHash =
      createFingerprintHash(
        request,
      );

    const sessionDurationMilliseconds =
      (rememberMe
        ? 30
        : 1) *
      24 *
      60 *
      60 *
      1_000;

    const expiresAt =
      new Date(
        now.getTime() +
          sessionDurationMilliseconds,
      );

    await prisma.$transaction(
      async (
        transaction,
      ) => {
        const device =
          await transaction.device.upsert({
            where: {
              userId_fingerprintHash:
                {
                  userId:
                    user.id,
                  fingerprintHash,
                },
            },

            create: {
              userId:
                user.id,
              fingerprintHash,
              name:
                "Admin workstation",
              status:
                DeviceStatus.UNTRUSTED,
              lastIpAddress:
                ipAddress,
              firstSeenAt:
                now,
              lastSeenAt:
                now,
            } as Prisma.DeviceUncheckedCreateInput,

            update: {
              lastIpAddress:
                ipAddress,
              lastSeenAt:
                now,
            },

            select: {
              id: true,
            },
          });

        await transaction.session.create({
          data: {
            userId:
              user.id,
            tokenHash,
            status:
              SessionStatus.ACTIVE,
            deviceId:
              device.id,
            ipAddress,
            userAgent,
            lastSeenAt:
              now,
            expiresAt,
          },
        });

        await transaction.user.update({
          where: {
            id: user.id,
          },

          data: {
            failedLoginAttempts:
              0,
            lockedUntil:
              null,
            lastLoginAt:
              now,
          },
        });

        await transaction.loginHistory.create({
          data: {
            userId:
              user.id,
            deviceId:
              device.id,
            emailAttempted:
              user.normalizedEmail,
            result:
              LoginResult.SUCCESS,
            ipAddress,
            userAgent,
            riskScore: 10,
          },
        });
      },
      {
        isolationLevel:
          Prisma
            .TransactionIsolationLevel
            .ReadCommitted,
      },
    );

    const response =
      createResponse(
        {
          success: true,
          message:
            "Administrator authentication successful.",
          redirectTo:
            "/admin",
        },
        200,
      );

    response.cookies.set({
      name:
        getAdminSessionCookieName(),
      value:
        rawToken,
      httpOnly:
        true,
      secure:
        process.env.NODE_ENV ===
        "production",
      sameSite:
        "lax",
      path: "/",
      expires:
        expiresAt,
      maxAge:
        Math.floor(
          sessionDurationMilliseconds /
            1_000,
        ),
      priority:
        "high",
    });

    return response;
  } catch (error: unknown) {
    console.error(
      "[ADMIN_LOGIN_ERROR]",
      error instanceof Error
        ? {
            name:
              error.name,
            message:
              error.message,
            stack:
              process.env.NODE_ENV ===
              "development"
                ? error.stack
                : undefined,
          }
        : error,
    );

    return createResponse(
      {
        success: false,
        code:
          "SERVICE_UNAVAILABLE",
        message:
          "The administrator authentication service is temporarily unavailable.",
      },
      503,
    );
  }
}
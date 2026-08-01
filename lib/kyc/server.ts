import { createHash } from "node:crypto";

import {
  SessionStatus,
  UserStatus,
} from "@prisma/client";
import { cookies } from "next/headers";

import type { AuthenticatedKycUser } from "@/lib/kyc/types";
import { prisma } from "@/lib/prisma";

export class KycApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, unknown>;

  constructor({
    status,
    code,
    message,
    details,
  }: {
    status: number;
    code: string;
    message: string;
    details?: Record<string, unknown>;
  }) {
    super(message);
    this.name = "KycApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function createNoStoreHeaders(): HeadersInit {
  return {
    "Cache-Control":
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    Pragma: "no-cache",
    Expires: "0",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  };
}

export function createKycJsonResponse(
  body: unknown,
  status = 200,
): Response {
  return Response.json(body, {
    status,
    headers: createNoStoreHeaders(),
  });
}

export function handleKycRouteError(error: unknown): Response {
  if (error instanceof KycApiError) {
    return createKycJsonResponse(
      {
        success: false,
        code: error.code,
        message: error.message,
        details: error.details,
      },
      error.status,
    );
  }

  console.error(
    "[KYC_ROUTE_UNEXPECTED_ERROR]",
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

  return createKycJsonResponse(
    {
      success: false,
      code: "INTERNAL_SERVER_ERROR",
      message:
        "The verification service is temporarily unavailable. Please try again shortly.",
    },
    500,
  );
}

function getSessionCookieName(): string {
  return (
    process.env.SESSION_COOKIE_NAME?.trim() ||
    "novera_session"
  );
}

function hashValue(value: string): string {
  return createHash("sha256")
    .update(value)
    .digest("hex");
}

export async function requireKycUser(): Promise<AuthenticatedKycUser> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(getSessionCookieName())?.value;

  if (!rawToken) {
    throw new KycApiError({
      status: 401,
      code: "AUTHENTICATION_REQUIRED",
      message: "Authentication is required.",
    });
  }

  const now = new Date();
  const tokenHash = hashValue(rawToken);

  const session = await prisma.session.findUnique({
    where: {
      tokenHash,
    },
    select: {
      id: true,
      status: true,
      expiresAt: true,
      user: {
        select: {
          id: true,
          publicId: true,
          firstName: true,
          middleName: true,
          lastName: true,
          email: true,
          phone: true,
          countryCode: true,
          status: true,
          deletedAt: true,
        },
      },
    },
  });

  if (
    !session ||
    session.status !== SessionStatus.ACTIVE ||
    session.expiresAt.getTime() <= now.getTime() ||
    session.user.deletedAt
  ) {
    throw new KycApiError({
      status: 401,
      code: "INVALID_SESSION",
      message: "Your session is invalid or has expired.",
    });
  }

  if (
    session.user.status === UserStatus.SUSPENDED ||
    session.user.status === UserStatus.CLOSED ||
    session.user.status === UserStatus.DECEASED
  ) {
    throw new KycApiError({
      status: 403,
      code: "ACCOUNT_RESTRICTED",
      message:
        "Your account cannot access identity verification at this time.",
    });
  }

  void prisma.session
    .update({
      where: {
        id: session.id,
      },
      data: {
        lastSeenAt: now,
      },
    })
    .catch(() => undefined);

  return {
    id: session.user.id,
    publicId: session.user.publicId,
    firstName: session.user.firstName,
    middleName: session.user.middleName,
    lastName: session.user.lastName,
    email: session.user.email,
    phone: session.user.phone,
    countryCode: session.user.countryCode,
    status: session.user.status,
  };
}

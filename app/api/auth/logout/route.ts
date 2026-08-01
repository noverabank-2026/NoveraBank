import { createHash } from "node:crypto";

import {
  AuditActorType,
  SessionStatus,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";

import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
 * CONFIGURATION
 * ======================================================= */

const DEFAULT_SESSION_COOKIE_NAME =
  "novera_session";

const DEFAULT_LOGOUT_REDIRECT =
  "/login";

const MAX_USER_AGENT_LENGTH = 2_000;
const MAX_REQUEST_ID_LENGTH = 160;

/* =========================================================
 * RESPONSE TYPES
 * ======================================================= */

type LogoutSuccessResponse = {
  success: true;
  message: string;
  redirectTo: string;
};

type LogoutErrorResponse = {
  success: false;
  code: string;
  message: string;
};

type LogoutResponse =
  | LogoutSuccessResponse
  | LogoutErrorResponse;

/* =========================================================
 * HELPERS
 * ======================================================= */

function getSessionCookieName(): string {
  return (
    process.env
      .SESSION_COOKIE_NAME?.trim() ||
    DEFAULT_SESSION_COOKIE_NAME
  );
}

function hashValue(value: string): string {
  return createHash("sha256")
    .update(value)
    .digest("hex");
}

function normalizeOptionalText(
  value: string | null | undefined,
  maximumLength: number,
): string | null {
  const normalized =
    value?.trim() ?? "";

  if (!normalized) {
    return null;
  }

  return normalized.slice(
    0,
    maximumLength,
  );
}

function getFirstForwardedValue(
  value: string | null,
): string | null {
  if (!value) {
    return null;
  }

  const firstValue =
    value.split(",")[0]?.trim();

  return firstValue || null;
}

function normalizeIpAddress(
  value: string | null,
): string | null {
  const forwardedValue =
    getFirstForwardedValue(value);

  if (!forwardedValue) {
    return null;
  }

  let candidate =
    forwardedValue.trim();

  if (
    candidate.startsWith("[") &&
    candidate.includes("]")
  ) {
    candidate = candidate.slice(
      1,
      candidate.indexOf("]"),
    );
  }

  const ipv4WithPort =
    candidate.match(
      /^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/,
    );

  if (ipv4WithPort?.[1]) {
    candidate = ipv4WithPort[1];
  }

  const isIpv4 =
    /^(?:\d{1,3}\.){3}\d{1,3}$/.test(
      candidate,
    );

  if (isIpv4) {
    const octets = candidate
      .split(".")
      .map((part) =>
        Number.parseInt(part, 10),
      );

    const isValidIpv4 =
      octets.length === 4 &&
      octets.every(
        (octet) =>
          Number.isInteger(octet) &&
          octet >= 0 &&
          octet <= 255,
      );

    return isValidIpv4
      ? candidate
      : null;
  }

  const looksLikeIpv6 =
    candidate.includes(":") &&
    /^[0-9a-fA-F:.]+$/.test(
      candidate,
    );

  return looksLikeIpv6
    ? candidate
    : null;
}

function getClientIpAddress(
  request: NextRequest,
): string | null {
  const candidateHeaders = [
    request.headers.get(
      "cf-connecting-ip",
    ),
    request.headers.get(
      "x-real-ip",
    ),
    request.headers.get(
      "x-forwarded-for",
    ),
    request.headers.get(
      "x-client-ip",
    ),
  ];

  for (const candidate of candidateHeaders) {
    const normalized =
      normalizeIpAddress(candidate);

    if (normalized) {
      return normalized;
    }
  }

  return null;
}

function getRequestId(
  request: NextRequest,
): string | null {
  return normalizeOptionalText(
    request.headers.get(
      "x-request-id",
    ) ??
      request.headers.get(
        "x-vercel-id",
      ) ??
      request.headers.get(
        "cf-ray",
      ),
    MAX_REQUEST_ID_LENGTH,
  );
}

function createJsonResponse(
  body: LogoutResponse,
  status: number,
): NextResponse<LogoutResponse> {
  return NextResponse.json(body, {
    status,

    headers: {
      "Cache-Control":
        "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
      "X-Content-Type-Options":
        "nosniff",
      "Referrer-Policy":
        "no-referrer",
      "Permissions-Policy":
        "camera=(), microphone=(), geolocation=()",
    },
  });
}

function clearSessionCookie(
  response: NextResponse,
): void {
  response.cookies.set({
    name: getSessionCookieName(),
    value: "",
    httpOnly: true,
    secure:
      process.env.NODE_ENV ===
      "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
    maxAge: 0,
    priority: "high",
  });
}

async function createLogoutAuditLog({
  userId,
  sessionId,
  request,
}: {
  userId: string;
  sessionId: string;
  request: NextRequest;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: userId,
        actorType:
          AuditActorType.USER,
        action: "AUTH_LOGOUT",
        entityType: "Session",
        entityId: sessionId,
        requestId:
          getRequestId(request),
        ipAddress:
          getClientIpAddress(request),
        userAgent:
          normalizeOptionalText(
            request.headers.get(
              "user-agent",
            ),
            MAX_USER_AGENT_LENGTH,
          ),
        metadata: {
          logoutType:
            "CURRENT_SESSION",
          source:
            "CUSTOMER_PORTAL",
        },
      },
    });
  } catch (error: unknown) {
    /*
     * Une erreur d’audit ne doit pas empêcher la déconnexion.
     */
    console.error(
      "[AUTH_LOGOUT_AUDIT_ERROR]",
      error instanceof Error
        ? error.message
        : error,
    );
  }
}

/* =========================================================
 * LOGOUT HANDLER
 * ======================================================= */

async function handleLogout(
  request: NextRequest,
): Promise<NextResponse<LogoutResponse>> {
  const cookieName =
    getSessionCookieName();

  const rawSessionToken =
    request.cookies.get(
      cookieName,
    )?.value;

  /*
   * La déconnexion est volontairement idempotente.
   * Si aucun cookie n’existe, le navigateur est quand même
   * considéré comme déconnecté.
   */
  if (!rawSessionToken) {
    const response =
      createJsonResponse(
        {
          success: true,
          message:
            "You have been logged out successfully.",
          redirectTo:
            DEFAULT_LOGOUT_REDIRECT,
        },
        200,
      );

    clearSessionCookie(response);

    return response;
  }

  const tokenHash =
    hashValue(rawSessionToken);

  try {
    const session =
      await prisma.session.findUnique({
        where: {
          tokenHash,
        },

        select: {
          id: true,
          userId: true,
          status: true,
          expiresAt: true,
        },
      });

    if (session) {
      const now = new Date();

      const nextStatus =
        session.expiresAt.getTime() <=
        now.getTime()
          ? SessionStatus.EXPIRED
          : SessionStatus.REVOKED;

      if (
        session.status ===
        SessionStatus.ACTIVE
      ) {
        await prisma.session.update({
          where: {
            id: session.id,
          },

          data: {
            status: nextStatus,
            revokedAt: now,
            revokeReason:
              nextStatus ===
              SessionStatus.EXPIRED
                ? "Session expired before logout."
                : "User logged out from the customer portal.",
            lastSeenAt: now,
          },
        });
      }

      await createLogoutAuditLog({
        userId: session.userId,
        sessionId: session.id,
        request,
      });
    }

    const response =
      createJsonResponse(
        {
          success: true,
          message:
            "You have been logged out successfully.",
          redirectTo:
            DEFAULT_LOGOUT_REDIRECT,
        },
        200,
      );

    clearSessionCookie(response);

    return response;
  } catch (error: unknown) {
    console.error(
      "[AUTH_LOGOUT_UNEXPECTED_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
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

    /*
     * Même si la base de données est momentanément indisponible,
     * le cookie local doit être supprimé afin que le navigateur
     * ne conserve pas une session utilisable.
     */
    const response =
      createJsonResponse(
        {
          success: false,
          code:
            "LOGOUT_DATABASE_ERROR",
          message:
            "Your local session was cleared, but the server could not complete the logout operation. Please try again.",
        },
        503,
      );

    clearSessionCookie(response);

    return response;
  }
}

/* =========================================================
 * ROUTES
 * ======================================================= */

/**
 * Méthode principale utilisée par le bouton Logout.
 */
export async function POST(
  request: NextRequest,
): Promise<NextResponse<LogoutResponse>> {
  return handleLogout(request);
}

/**
 * DELETE est également accepté pour les clients qui utilisent
 * une approche REST stricte pour supprimer la session active.
 */
export async function DELETE(
  request: NextRequest,
): Promise<NextResponse<LogoutResponse>> {
  return handleLogout(request);
}
import {
  UserRole,
  UserStatus,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  AdminCardRequestError,
  getAdminCardRequest,
} from "@/lib/admin/cards/service";
import {
  validateSessionToken,
} from "@/lib/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const RESPONSE_HEADERS = {
  "Cache-Control":
    "private, no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "X-Content-Type-Options": "nosniff",
} satisfies HeadersInit;

const CARD_ADMIN_ROLES = [
  UserRole.ADMIN,
  UserRole.OPERATIONS,
  UserRole.SUPER_ADMIN,
] as const;

type RouteContext = {
  params: Promise<{
    requestId: string;
  }>;
};

type ApiErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

function createErrorResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details !== undefined
          ? {
              details,
            }
          : {}),
      },
    },
    {
      status,
      headers: RESPONSE_HEADERS,
    },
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

async function requireCardAdministrator(
  request: NextRequest,
) {
  const cookieName =
    getAdminSessionCookieName();

  const rawToken =
    request.cookies.get(
      cookieName,
    )?.value ?? null;

  const authentication =
    await validateSessionToken(
      rawToken,
      {
        touch: true,
        requireVerifiedEmail: true,
        allowedRoles:
          CARD_ADMIN_ROLES,
        allowedStatuses: [
          UserStatus.ACTIVE,
        ],
      },
    );

  if (authentication.authenticated) {
    return {
      authenticated: true,
      user: authentication.user,
    } as const;
  }

  switch (authentication.reason) {
    case "EMAIL_NOT_VERIFIED":
      return {
        authenticated: false,
        response: createErrorResponse(
          403,
          "ADMIN_EMAIL_NOT_VERIFIED",
          "The administrator email address must be verified before accessing physical card requests.",
          {
            reason:
              authentication.reason,
          },
        ),
      } as const;

    case "ACCOUNT_RESTRICTED":
      return {
        authenticated: false,
        response: createErrorResponse(
          403,
          "ADMIN_ACCOUNT_RESTRICTED",
          "The administrator account must be active before accessing physical card requests.",
          {
            reason:
              authentication.reason,
          },
        ),
      } as const;

    case "INVALID_ROLE":
      return {
        authenticated: false,
        response: createErrorResponse(
          403,
          "INSUFFICIENT_ADMIN_ROLE",
          "Your current administrator role does not allow access to physical card requests.",
          {
            reason:
              authentication.reason,
            allowedRoles:
              CARD_ADMIN_ROLES,
          },
        ),
      } as const;

    case "USER_DELETED":
      return {
        authenticated: false,
        response: createErrorResponse(
          403,
          "ADMIN_ACCOUNT_DELETED",
          "This administrator account is no longer available.",
          {
            reason:
              authentication.reason,
          },
        ),
      } as const;

    case "SESSION_EXPIRED":
      return {
        authenticated: false,
        response: createErrorResponse(
          401,
          "ADMIN_SESSION_EXPIRED",
          "Your administrator session has expired. Please sign in again.",
          {
            reason:
              authentication.reason,
          },
        ),
      } as const;

    case "SESSION_REVOKED":
      return {
        authenticated: false,
        response: createErrorResponse(
          401,
          "ADMIN_SESSION_REVOKED",
          "Your administrator session has been revoked. Please sign in again.",
          {
            reason:
              authentication.reason,
          },
        ),
      } as const;

    case "SESSION_NOT_FOUND":
      return {
        authenticated: false,
        response: createErrorResponse(
          401,
          "ADMIN_SESSION_NOT_FOUND",
          "Your administrator session could not be found. Please sign in again.",
          {
            reason:
              authentication.reason,
          },
        ),
      } as const;

    case "DATABASE_ERROR":
      return {
        authenticated: false,
        response: createErrorResponse(
          503,
          "AUTHENTICATION_SERVICE_UNAVAILABLE",
          "The authentication service is temporarily unavailable.",
          {
            reason:
              authentication.reason,
          },
        ),
      } as const;

    case "MISSING_TOKEN":
    default:
      return {
        authenticated: false,
        response: createErrorResponse(
          401,
          "ADMIN_AUTHENTICATION_REQUIRED",
          "Administrator authentication is required.",
          {
            reason:
              authentication.reason,
          },
        ),
      } as const;
  }
}

function normalizeRequestId(
  value: string | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const requestId =
    value.trim();

  if (
    requestId.length < 5 ||
    requestId.length > 191
  ) {
    return null;
  }

  return requestId;
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
): Promise<Response> {
  try {
    const administrator =
      await requireCardAdministrator(
        request,
      );

    if (!administrator.authenticated) {
      return administrator.response;
    }

    const {
      requestId: rawRequestId,
    } = await context.params;

    const requestId =
      normalizeRequestId(
        rawRequestId,
      );

    if (!requestId) {
      return createErrorResponse(
        400,
        "INVALID_CARD_REQUEST_ID",
        "The physical card request identifier is invalid.",
      );
    }

    const data =
      await getAdminCardRequest(
        requestId,
      );

    return NextResponse.json(
      {
        success: true,
        data,
      },
      {
        status: 200,
        headers: RESPONSE_HEADERS,
      },
    );
  } catch (error: unknown) {
    if (
      error instanceof
      AdminCardRequestError
    ) {
      return createErrorResponse(
        error.statusCode,
        error.code,
        error.message,
      );
    }

    console.error(
      "[ADMIN_CARD_REQUEST_API_GET_ERROR]",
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

    return createErrorResponse(
      500,
      "ADMIN_CARD_REQUEST_FETCH_FAILED",
      "Unable to load the physical card request.",
    );
  }
}
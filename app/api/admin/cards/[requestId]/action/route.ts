import {
  UserRole,
  UserStatus,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { ZodError } from "zod";

import {
  AdminCardRequestError,
  performAdminCardRequestAction,
} from "@/lib/admin/cards/service";
import {
  parseAdminCardRequestActionInput,
} from "@/lib/admin/cards/validation";
import {
  validateSessionToken,
} from "@/lib/auth/session";
import {
  sendCardApprovedEmail,
} from "@/lib/mail/cards/send-card-approved-email";
import {
  sendCardDeliveredEmail,
} from "@/lib/mail/cards/send-card-delivered-email";
import {
  sendCardInformationRequestedEmail,
} from "@/lib/mail/cards/send-card-information-requested-email";
import {
  sendCardRejectedEmail,
} from "@/lib/mail/cards/send-card-rejected-email";
import {
  sendCardShippedEmail,
} from "@/lib/mail/cards/send-card-shipped-email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 60;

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

type ApiErrorPayload = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

type CardActionInput = ReturnType<
  typeof parseAdminCardRequestActionInput
>;

type CardActionEmailResult = {
  attempted: boolean;
  sent: boolean;
  error: string | null;
};

function createErrorResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): NextResponse<ApiErrorPayload> {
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
          "The administrator email address must be verified before managing physical card requests.",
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
          "The administrator account must be active before managing physical card requests.",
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
          "Your current administrator role does not allow you to manage physical card requests.",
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
            cookieName,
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

async function sendActionEmail({
  requestId,
  action,
}: {
  requestId: string;
  action: CardActionInput;
}): Promise<CardActionEmailResult> {
  try {
    switch (action.action) {
      case "APPROVE":
        await sendCardApprovedEmail({
          physicalCardRequestId:
            requestId,
          note: action.note,
        });
        break;

      case "REJECT":
        await sendCardRejectedEmail({
          physicalCardRequestId:
            requestId,
          reason: action.reason,
        });
        break;

      case "REQUEST_INFORMATION":
        await sendCardInformationRequestedEmail(
          {
            physicalCardRequestId:
              requestId,
            message: action.message,
          },
        );
        break;

      case "MARK_SHIPPED":
        await sendCardShippedEmail({
          physicalCardRequestId:
            requestId,
        });
        break;

      case "MARK_DELIVERED":
        await sendCardDeliveredEmail({
          physicalCardRequestId:
            requestId,
        });
        break;

      case "START_PRODUCTION":
      case "COMPLETE_PRODUCTION":
      case "MARK_IN_TRANSIT":
      case "MARK_DELIVERY_FAILED":
      case "MARK_RETURNED":
      case "CANCEL":
        return {
          attempted: false,
          sent: false,
          error: null,
        };

      default: {
        const exhaustiveCheck: never =
          action;

        return exhaustiveCheck;
      }
    }

    return {
      attempted: true,
      sent: true,
      error: null,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "The customer email could not be sent.";

    console.error(
      "[ADMIN_CARD_REQUEST_EMAIL_ERROR]",
      {
        requestId,
        action: action.action,
        error:
          error instanceof Error
            ? {
                name: error.name,
                message: error.message,
                stack:
                  process.env
                    .NODE_ENV ===
                  "development"
                    ? error.stack
                    : undefined,
              }
            : error,
      },
    );

    return {
      attempted: true,
      sent: false,
      error: message,
    };
  }
}

export async function POST(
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

    let payload: unknown;

    try {
      payload =
        await request.json();
    } catch {
      return createErrorResponse(
        400,
        "INVALID_JSON_BODY",
        "The request body must contain valid JSON.",
      );
    }

    const action =
      parseAdminCardRequestActionInput(
        payload,
      );

    const result =
      await performAdminCardRequestAction(
        requestId,
        administrator.user.id,
        action,
      );

    /*
     * The database action is completed before the email
     * provider is contacted.
     *
     * A temporary email failure must not roll back a valid
     * administrative action.
     */
    const email =
      await sendActionEmail({
        requestId,
        action,
      });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...result,
          email,
        },
      },
      {
        status: 200,
        headers: RESPONSE_HEADERS,
      },
    );
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return createErrorResponse(
        400,
        "INVALID_ACTION",
        "The physical card request action is invalid.",
        error.flatten().fieldErrors,
      );
    }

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
      "[ADMIN_CARD_REQUEST_ACTION_API_ERROR]",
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
      "ADMIN_CARD_REQUEST_ACTION_FAILED",
      "The physical card request action could not be completed.",
    );
  }
}
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { ZodError } from "zod";

import {
  AdminDepositError,
  performAdminDepositAction,
} from "@/lib/admin/deposits/service";
import type {
  AdminDepositActionInput,
} from "@/lib/admin/deposits/types";
import {
  parseAdminDepositActionInput,
  parseAdminDepositId,
} from "@/lib/admin/deposits/validation";
import {
  requireAdmin,
} from "@/lib/admin/require-admin";
import {
  sendDepositApprovedEmail,
} from "@/lib/mail/deposits/send-deposit-approved-email";
import {
  sendDepositCancelledEmail,
} from "@/lib/mail/deposits/send-deposit-cancelled-email";
import {
  sendDepositUnconfirmedEmail,
} from "@/lib/mail/deposits/send-deposit-unconfirmed-email";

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

type RouteContext = {
  params: Promise<{
    depositId: string;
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

type DepositActionEmailResult = {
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

function normalizeDepositId(
  value: string | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const normalizedId =
    value.trim();

  if (
    normalizedId.length < 5 ||
    normalizedId.length > 191
  ) {
    return null;
  }

  return normalizedId;
}

async function sendActionEmail({
  depositId,
  action,
}: {
  depositId: string;
  action: AdminDepositActionInput;
}): Promise<DepositActionEmailResult> {
  try {
    switch (action.action) {
      case "APPROVE":
        await sendDepositApprovedEmail({
          depositId,
          note: action.note,
        });

        break;

      case "MARK_UNCONFIRMED":
        await sendDepositUnconfirmedEmail({
          depositId,
          reason: action.reason,
        });

        break;

      case "CANCEL":
        await sendDepositCancelledEmail({
          depositId,
          reason: action.reason,
        });

        break;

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
        : "The customer deposit email could not be sent.";

    console.error(
      "[ADMIN_DEPOSIT_EMAIL_ERROR]",
      {
        depositId,
        action: action.action,
        error:
          error instanceof Error
            ? {
                name: error.name,
                message:
                  error.message,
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
    const adminSession =
      await requireAdmin({
        permissions: [
          "ADMIN_DASHBOARD_VIEW",
        ],
        requireAllPermissions: true,
        loginRedirect:
          "/admin/login",
        forbiddenRedirect:
          "/admin/login?error=access-denied",
      });

    const {
      depositId:
        rawDepositId,
    } = await context.params;

    const normalizedDepositId =
      normalizeDepositId(
        rawDepositId,
      );

    if (!normalizedDepositId) {
      return createErrorResponse(
        400,
        "INVALID_DEPOSIT_ID",
        "The deposit identifier is invalid.",
      );
    }

    const depositId =
      parseAdminDepositId(
        normalizedDepositId,
      );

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
      parseAdminDepositActionInput(
        payload,
      );

    const result =
      await performAdminDepositAction(
        depositId,
        adminSession.user.id,
        action,
      );

    /*
     * The financial action is already committed at this point.
     *
     * An email provider failure must never cancel or roll back
     * a valid deposit decision or customer account credit.
     */
    const email =
      await sendActionEmail({
        depositId:
          result.deposit.id,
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
    if (
      error instanceof
      ZodError
    ) {
      return createErrorResponse(
        400,
        "INVALID_REQUEST",
        "The deposit action request is invalid.",
        error.flatten()
          .fieldErrors,
      );
    }

    if (
      error instanceof
      AdminDepositError
    ) {
      return createErrorResponse(
        error.statusCode,
        error.code,
        error.message,
      );
    }

    console.error(
      "[ADMIN_DEPOSIT_ACTION_API_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
            message:
              error.message,
            stack:
              process.env
                .NODE_ENV ===
              "development"
                ? error.stack
                : undefined,
          }
        : error,
    );

    return createErrorResponse(
      500,
      "ADMIN_DEPOSIT_ACTION_FAILED",
      "Unable to complete the deposit action.",
    );
  }
}
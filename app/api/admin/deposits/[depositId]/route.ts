import {
  NextRequest,
  NextResponse,
} from "next/server";
import { ZodError } from "zod";

import {
  AdminDepositError,
  getAdminDeposit,
} from "@/lib/admin/deposits/service";
import {
  parseAdminDepositId,
} from "@/lib/admin/deposits/validation";
import {
  requireAdmin,
} from "@/lib/admin/require-admin";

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

export async function GET(
  _request: NextRequest,
  context: RouteContext,
): Promise<Response> {
  try {
    await requireAdmin({
      permissions: [
        "ADMIN_DASHBOARD_VIEW",
      ],
      requireAllPermissions: true,
      loginRedirect: "/admin/login",
      forbiddenRedirect:
        "/admin/login?error=access-denied",
    });

    const {
      depositId: rawDepositId,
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

    const data =
      await getAdminDeposit(
        depositId,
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
      ZodError
    ) {
      return createErrorResponse(
        400,
        "INVALID_DEPOSIT_ID",
        "The deposit identifier is invalid.",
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
      "[ADMIN_DEPOSIT_API_GET_ERROR]",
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

    return createErrorResponse(
      500,
      "ADMIN_DEPOSIT_FETCH_FAILED",
      "Unable to load the customer deposit.",
    );
  }
}
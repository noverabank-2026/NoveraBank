import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  AdminCardRequestError,
  getAdminCardRequest,
} from "@/lib/admin/cards/service";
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

function normalizeRequestId(
  value: string | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const requestId = value.trim();

  if (
    requestId.length < 5 ||
    requestId.length > 191
  ) {
    return null;
  }

  return requestId;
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
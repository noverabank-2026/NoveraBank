import {
  TransactionStatus,
  UserRole,
  UserStatus,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { ZodError } from "zod";

import {
  listAdminDeposits,
} from "@/lib/admin/deposits/service";
import {
  parseAdminDepositListInput,
} from "@/lib/admin/deposits/validation";
import type {
  AdminDepositMethod,
} from "@/lib/admin/deposits/types";
import { requireAdmin } from "@/lib/admin/require-admin";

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
          ? { details }
          : {}),
      },
    },
    {
      status,
      headers: RESPONSE_HEADERS,
    },
  );
}

function getOptionalTransactionStatus(
  value: string | null,
): TransactionStatus | undefined {
  if (!value) {
    return undefined;
  }

  return Object.values(
    TransactionStatus,
  ).includes(
    value as TransactionStatus,
  )
    ? (value as TransactionStatus)
    : undefined;
}

function getOptionalDepositMethod(
  value: string | null,
): AdminDepositMethod | undefined {
  if (
    value === "BANK_TRANSFER" ||
    value ===
      "CRYPTO_USDT_TRC20" ||
    value === "UNKNOWN"
  ) {
    return value;
  }

  return undefined;
}

export async function GET(
  request: NextRequest,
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

    const searchParams =
      request.nextUrl.searchParams;

    const rawStatus =
      searchParams.get("status");

    const rawMethod =
      searchParams.get("method");

    if (
      rawStatus &&
      !Object.values(
        TransactionStatus,
      ).includes(
        rawStatus as TransactionStatus,
      )
    ) {
      return createErrorResponse(
        400,
        "INVALID_DEPOSIT_STATUS",
        "The deposit status filter is invalid.",
      );
    }

    if (
      rawMethod &&
      getOptionalDepositMethod(
        rawMethod,
      ) === undefined
    ) {
      return createErrorResponse(
        400,
        "INVALID_DEPOSIT_METHOD",
        "The deposit method filter is invalid.",
      );
    }

    const input =
      parseAdminDepositListInput({
        page:
          searchParams.get("page") ??
          undefined,
        pageSize:
          searchParams.get(
            "pageSize",
          ) ?? undefined,
        search:
          searchParams.get(
            "search",
          ) ?? undefined,
        status:
          getOptionalTransactionStatus(
            rawStatus,
          ),
        method:
          getOptionalDepositMethod(
            rawMethod,
          ),
      });

    const data =
      await listAdminDeposits(
        input,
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
  } catch (error) {
    if (error instanceof ZodError) {
      return createErrorResponse(
        400,
        "INVALID_REQUEST",
        "The deposit filters are invalid.",
        error.flatten().fieldErrors,
      );
    }

    console.error(
      "[ADMIN_DEPOSITS_API_LIST_ERROR]",
      error,
    );

    return createErrorResponse(
      500,
      "ADMIN_DEPOSITS_FETCH_FAILED",
      "Unable to load customer deposit requests.",
    );
  }
}

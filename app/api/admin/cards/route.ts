import {
  CardRequestStatus,
  DeliveryStatus,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { ZodError } from "zod";

import {
  listAdminCardRequests,
} from "@/lib/admin/cards/service";
import {
  parseAdminCardRequestListInput,
} from "@/lib/admin/cards/validation";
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

type StringEnum = Record<string, string>;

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

function isValidEnumValue<
  TEnum extends StringEnum,
>(
  value: string,
  enumObject: TEnum,
): value is TEnum[keyof TEnum] {
  return Object.values(
    enumObject,
  ).includes(
    value as TEnum[keyof TEnum],
  );
}

function parseOptionalEnumValue<
  TEnum extends StringEnum,
>(
  value: string | null,
  enumObject: TEnum,
): TEnum[keyof TEnum] | undefined {
  if (!value) {
    return undefined;
  }

  return isValidEnumValue(
    value,
    enumObject,
  )
    ? value
    : undefined;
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

    const page =
      searchParams.get("page") ??
      undefined;

    const pageSize =
      searchParams.get("pageSize") ??
      undefined;

    const search =
      searchParams.get("search") ??
      undefined;

    const statusValue =
      searchParams.get("status");

    const deliveryStatusValue =
      searchParams.get(
        "deliveryStatus",
      );

    if (
      statusValue &&
      !isValidEnumValue(
        statusValue,
        CardRequestStatus,
      )
    ) {
      return createErrorResponse(
        400,
        "INVALID_CARD_REQUEST_STATUS",
        "The card request status filter is invalid.",
      );
    }

    if (
      deliveryStatusValue &&
      !isValidEnumValue(
        deliveryStatusValue,
        DeliveryStatus,
      )
    ) {
      return createErrorResponse(
        400,
        "INVALID_DELIVERY_STATUS",
        "The delivery status filter is invalid.",
      );
    }

    const input =
      parseAdminCardRequestListInput({
        page,
        pageSize,
        search,
        status:
          parseOptionalEnumValue(
            statusValue,
            CardRequestStatus,
          ),
        deliveryStatus:
          parseOptionalEnumValue(
            deliveryStatusValue,
            DeliveryStatus,
          ),
      });

    const data =
      await listAdminCardRequests(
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
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return createErrorResponse(
        400,
        "INVALID_REQUEST",
        "The card request filters are invalid.",
        error.flatten().fieldErrors,
      );
    }

    console.error(
      "[ADMIN_CARDS_API_LIST_ERROR]",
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
      "ADMIN_CARD_REQUESTS_FETCH_FAILED",
      "Unable to load physical card requests.",
    );
  }
}
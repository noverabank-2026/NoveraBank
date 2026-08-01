import {
  Prisma,
} from "@prisma/client";

import {
  CardSensitiveDataError,
  getSensitiveCardDetails,
} from "@/lib/cards/card-sensitive-data-service";
import {
  CardServiceError,
} from "@/lib/cards/errors";
import {
  createKycJsonResponse,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = Readonly<{
  params: Promise<{
    cardId: string;
  }>;
}>;

type JsonResponseBody =
  Record<string, unknown>;

function applySensitiveResponseHeaders(
  response: Response,
): Response {
  response.headers.set(
    "Cache-Control",
    [
      "private",
      "no-store",
      "no-cache",
      "must-revalidate",
      "max-age=0",
    ].join(", "),
  );

  response.headers.set(
    "Pragma",
    "no-cache",
  );

  response.headers.set(
    "Expires",
    "0",
  );

  response.headers.set(
    "X-Content-Type-Options",
    "nosniff",
  );

  response.headers.set(
    "X-Frame-Options",
    "DENY",
  );

  response.headers.set(
    "Referrer-Policy",
    "no-referrer",
  );

  response.headers.set(
    "Permissions-Policy",
    [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "payment=()",
      "usb=()",
    ].join(", "),
  );

  return response;
}

function createSensitiveJsonResponse(
  body: JsonResponseBody,
  status = 200,
): Response {
  const response =
    createKycJsonResponse(
      body,
      status,
    );

  return applySensitiveResponseHeaders(
    response,
  );
}

function handleSensitiveDetailsError(
  error: unknown,
): Response {
  if (
    error instanceof
    CardSensitiveDataError
  ) {
    return createSensitiveJsonResponse(
      {
        success: false,
        code: error.code,
        message: error.message,
      },
      error.status,
    );
  }

  if (
    error instanceof
    CardServiceError
  ) {
    return createSensitiveJsonResponse(
      {
        success: false,
        code: error.code,
        message: error.message,
      },
      error.status,
    );
  }

  if (
    error instanceof
    Prisma.PrismaClientKnownRequestError
  ) {
    if (
      error.code === "P2023"
    ) {
      return createSensitiveJsonResponse(
        {
          success: false,
          code:
            "INVALID_CARD_IDENTIFIER",
          message:
            "The card identifier is invalid.",
        },
        422,
      );
    }

    if (
      error.code === "P2025"
    ) {
      return createSensitiveJsonResponse(
        {
          success: false,
          code:
            "CARD_NOT_FOUND",
          message:
            "The requested card was not found.",
        },
        404,
      );
    }
  }

  console.error(
    "[CARD_SENSITIVE_DETAILS_ROUTE_ERROR]",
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
      : {
          message:
            "Unknown sensitive card details error.",
        },
  );

  return createSensitiveJsonResponse(
    {
      success: false,
      code:
        "CARD_SENSITIVE_DETAILS_FAILED",
      message:
        "We could not securely retrieve your card details. Please try again.",
    },
    500,
  );
}

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user =
      await requireKycUser();

    const params =
      await context.params;

    const cardId =
      params.cardId?.trim() ?? "";

    if (
      !cardId ||
      cardId.length > 191
    ) {
      return createSensitiveJsonResponse(
        {
          success: false,
          code:
            "INVALID_CARD_IDENTIFIER",
          message:
            "A valid card identifier is required.",
        },
        422,
      );
    }

    const details =
      await getSensitiveCardDetails({
        userId:
          user.id,

        cardId,
      });

    return createSensitiveJsonResponse(
      {
        success: true,

        data: {
          fullNumber:
            details.fullNumber,

          cvv:
            details.cvv,

          expiryMonth:
            details.expiryMonth,

          expiryYear:
            details.expiryYear,

          expiresAt:
            details.expiresAt,
        },
      },
      200,
    );
  } catch (error) {
    return handleSensitiveDetailsError(
      error,
    );
  }
}
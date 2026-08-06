import {
  confirmTransfer,
} from "@/lib/transfers/confirmation-service";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  transferConfirmationSchema,
} from "@/lib/transfers/validation";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type TransferConfirmationRequestBody = {
  quoteToken?: unknown;
  confirmationCode?: unknown;
  idempotencyKey?: unknown;
};

function getClientIp(
  request: Request,
): string | null {
  const forwardedFor =
    request.headers.get(
      "x-forwarded-for",
    );

  if (forwardedFor) {
    const firstAddress =
      forwardedFor
        .split(",")[0]
        ?.trim();

    if (firstAddress) {
      return firstAddress;
    }
  }

  const realIp =
    request.headers
      .get("x-real-ip")
      ?.trim();

  return realIp || null;
}

function getIdempotencyKey({
  request,
  body,
}: {
  request: Request;
  body: TransferConfirmationRequestBody | null;
}): unknown {
  const headerValue =
    request.headers
      .get("idempotency-key")
      ?.trim();

  if (headerValue) {
    return headerValue;
  }

  return body?.idempotencyKey;
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const rawBody = await request
      .json()
      .catch(() => null);

    const body =
      typeof rawBody === "object" &&
      rawBody !== null &&
      !Array.isArray(rawBody)
        ? (rawBody as TransferConfirmationRequestBody)
        : null;

    const parsedBody =
      transferConfirmationSchema.safeParse({
        quoteToken:
          body?.quoteToken,
        confirmationCode:
          body?.confirmationCode,
        idempotencyKey:
          getIdempotencyKey({
            request,
            body,
          }),
      });

    if (!parsedBody.success) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "INVALID_TRANSFER_CONFIRMATION",
          message:
            "The transfer confirmation information is invalid.",
          fieldErrors:
            parsedBody.error.flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const transfer =
      await confirmTransfer({
        userId:
          authenticatedUser.id,
        quoteToken:
          parsedBody.data.quoteToken,
        idempotencyKey:
          parsedBody.data
            .idempotencyKey,
        confirmationCode:
          parsedBody.data
            .confirmationCode,
        ipAddress:
          getClientIp(request),
        userAgent:
          request.headers
            .get("user-agent")
            ?.trim() ||
          null,
      });

    return createKycJsonResponse(
      {
        success: true,
        code:
          "TRANSFER_COMPLETED",
        message:
          "The transfer was completed successfully.",
        transfer,
      },
      200,
    );
  } catch (error) {
    if (
      error instanceof
      TransferServiceError
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code: error.code,
          message: error.message,
        },
        error.status,
      );
    }

    console.error(
      "[TRANSFER_CONFIRM_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(
      error,
    );
  }
}
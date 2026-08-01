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

function getClientIp(
  request: Request,
): string | null {
  const forwardedFor =
    request.headers.get(
      "x-forwarded-for",
    );

  if (forwardedFor) {
    return (
      forwardedFor
        .split(",")[0]
        ?.trim() ?? null
    );
  }

  return (
    request.headers.get("x-real-ip") ??
    null
  );
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();

    const body = await request
      .json()
      .catch(() => null);

    const headerIdempotencyKey =
      request.headers
        .get("idempotency-key")
        ?.trim();

    const parsedBody =
      transferConfirmationSchema.safeParse(
        {
          ...(typeof body === "object" &&
          body !== null
            ? body
            : {}),
          idempotencyKey:
            headerIdempotencyKey ||
            (typeof body === "object" &&
            body !== null &&
            "idempotencyKey" in body
              ? (
                  body as {
                    idempotencyKey?: unknown;
                  }
                ).idempotencyKey
              : undefined),
        },
      );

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
        userId: user.id,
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
          request.headers.get(
            "user-agent",
          ),
      });

    return createKycJsonResponse({
      success: true,
      transfer,
    });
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

    return handleKycRouteError(error);
  }
}

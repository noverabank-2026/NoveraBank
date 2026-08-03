import { z } from "zod";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  confirmWithdrawal,
  createWithdrawalQuote,
} from "@/lib/withdraw/service";
import {
  WithdrawError,
} from "@/lib/withdraw/types";
import {
  confirmWithdrawSchema,
  withdrawQuoteSchema,
} from "@/lib/withdraw/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const directConfirmSchema = withdrawQuoteSchema
  .extend({
    termsAccepted: z.literal(true, {
      error: "You must accept the withdrawal terms.",
    }),
    termsVersion: z
      .string()
      .trim()
      .max(40)
      .optional(),
    idempotencyKey: z
      .string()
      .trim()
      .min(16)
      .max(160),
  })
  .strict();

async function readJsonBody(
  request: Request,
): Promise<unknown> {
  try {
    return (await request.json()) as unknown;
  } catch {
    return null;
  }
}

function getRequestMetadata(
  request: Request,
): {
  ipAddress: string | null;
  userAgent: string | null;
} {
  const forwardedFor =
    request.headers.get("x-forwarded-for");

  const forwardedIp =
    forwardedFor
      ?.split(",")
      .map((value) => value.trim())
      .find(Boolean) ?? null;

  return {
    ipAddress:
      forwardedIp ||
      request.headers.get("x-real-ip")?.trim() ||
      null,
    userAgent:
      request.headers.get("user-agent")?.trim() ||
      null,
  };
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const body = await readJsonBody(request);

    if (body === null) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_JSON",
          message:
            "The request body is not valid JSON.",
        },
        400,
      );
    }

    const requestMetadata =
      getRequestMetadata(request);

    /*
     * Standard flow:
     * The client already owns a valid server-side quote.
     */
    const quotedRequest =
  confirmWithdrawSchema.safeParse(body);

    if (quotedRequest.success) {
      const withdrawal =
        await confirmWithdrawal({
          userId: authenticatedUser.id,
          quoteToken:
            quotedRequest.data.quoteToken,
          idempotencyKey:
            quotedRequest.data.idempotencyKey,
          destinationId:
            quotedRequest.data.destinationId ??
            null,
          termsAccepted:
            quotedRequest.data.termsAccepted,
          termsVersion:
            quotedRequest.data.termsVersion,
          destinationDetails:
            quotedRequest.data
              .destinationDetails ?? null,
          ...requestMetadata,
        });

      return createKycJsonResponse(
        {
          success: true,
          message:
            "The withdrawal was submitted successfully.",
          withdrawal,
        },
        201,
      );
    }

    /*
     * Compatibility flow:
     * The client submits the account, method, destination
     * and amount directly. The API first creates a quote,
     * then confirms that quote using the same destination.
     */
    const directRequest =
      directConfirmSchema.safeParse(body);

    if (!directRequest.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "The withdrawal confirmation information is invalid.",
          fieldErrors:
            directRequest.error.flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const quote =
      await createWithdrawalQuote({
        userId: authenticatedUser.id,
        accountId:
          directRequest.data.accountId,
        methodId:
          directRequest.data.methodId,
        destinationId:
          directRequest.data.destinationId ??
          null,
        amount: directRequest.data.amount,
        currency:
          directRequest.data.currency,
        destinationDetails:
          directRequest.data
            .destinationDetails ?? null,
      });

    const withdrawal =
      await confirmWithdrawal({
        userId: authenticatedUser.id,
        quoteToken: quote.quoteToken,
        idempotencyKey:
          directRequest.data.idempotencyKey,
        destinationId:
          directRequest.data.destinationId ??
          quote.destination?.id ??
          null,
        termsAccepted:
          directRequest.data.termsAccepted,
        termsVersion:
          directRequest.data.termsVersion,
        destinationDetails:
          directRequest.data
            .destinationDetails ?? null,
        ...requestMetadata,
      });

    return createKycJsonResponse(
      {
        success: true,
        message:
          "The withdrawal was submitted successfully.",
        withdrawal,
      },
      201,
    );
  } catch (error: unknown) {
    if (error instanceof WithdrawError) {
      return createKycJsonResponse(
        {
          success: false,
          code: error.code,
          message: error.message,
          ...(error.details
            ? {
                details: error.details,
              }
            : {}),
        },
        error.status,
      );
    }

    console.error(
      "[WITHDRAW_CONFIRM_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
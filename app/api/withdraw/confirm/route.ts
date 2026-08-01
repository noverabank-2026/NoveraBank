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
  withdrawConfirmSchema,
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
    termsVersion: z.string().trim().optional(),
    idempotencyKey: z.string().trim().min(16).max(160),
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

function getRequestMetadata(request: Request): {
  ipAddress: string | null;
  userAgent: string | null;
} {
  const forwardedFor = request.headers.get(
    "x-forwarded-for",
  );

  return {
    ipAddress:
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      null,
    userAgent: request.headers.get("user-agent"),
  };
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const body = await readJsonBody(request);

    if (body === null) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_JSON",
          message: "The request body is not valid JSON.",
        },
        400,
      );
    }

    const metadata = getRequestMetadata(request);

    const quotedRequest =
      withdrawConfirmSchema.safeParse(body);

    if (quotedRequest.success) {
      const withdrawal = await confirmWithdrawal({
        userId: user.id,
        quoteToken: quotedRequest.data.quoteToken,
        idempotencyKey:
          quotedRequest.data.idempotencyKey,
        termsAccepted:
          quotedRequest.data.termsAccepted,
        termsVersion:
          quotedRequest.data.termsVersion,
        destinationDetails:
          quotedRequest.data.destinationDetails ?? null,
        ...metadata,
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
     * The mobile page may submit account, method and amount directly.
     * The API first creates a server-side quote, then confirms it.
     */
    const directRequest = directConfirmSchema.safeParse(
      body,
    );

    if (!directRequest.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "The withdrawal confirmation information is invalid.",
          fieldErrors:
            directRequest.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const quote = await createWithdrawalQuote({
      userId: user.id,
      accountId: directRequest.data.accountId,
      methodId: directRequest.data.methodId,
      amount: directRequest.data.amount,
      currency: directRequest.data.currency,
      destinationDetails:
        directRequest.data.destinationDetails ?? null,
    });

    const withdrawal = await confirmWithdrawal({
      userId: user.id,
      quoteToken: quote.quoteToken,
      idempotencyKey:
        directRequest.data.idempotencyKey,
      termsAccepted:
        directRequest.data.termsAccepted,
      termsVersion:
        directRequest.data.termsVersion,
      destinationDetails:
        directRequest.data.destinationDetails ?? null,
      ...metadata,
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
  } catch (error) {
    if (error instanceof WithdrawError) {
      return createKycJsonResponse(
        {
          success: false,
          code: error.code,
          message: error.message,
          ...(error.details
            ? { details: error.details }
            : {}),
        },
        error.status,
      );
    }

    console.error("[WITHDRAW_CONFIRM_POST_ERROR]", error);
    return handleKycRouteError(error);
  }
}

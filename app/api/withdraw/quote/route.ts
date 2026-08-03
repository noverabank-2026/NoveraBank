import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  createWithdrawalQuote,
} from "@/lib/withdraw/service";
import {
  WithdrawError,
} from "@/lib/withdraw/types";
import {
  withdrawQuoteSchema,
} from "@/lib/withdraw/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

async function readJsonBody(
  request: Request,
): Promise<unknown> {
  try {
    return (await request.json()) as unknown;
  } catch {
    return null;
  }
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

    const parsed =
      withdrawQuoteSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "The withdrawal information is invalid.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const quote =
      await createWithdrawalQuote({
        userId: authenticatedUser.id,
        accountId: parsed.data.accountId,
        methodId: parsed.data.methodId,
        destinationId:
          parsed.data.destinationId ?? null,
        amount: parsed.data.amount,
        currency: parsed.data.currency,
        destinationDetails:
          parsed.data.destinationDetails ?? null,
      });

    return createKycJsonResponse(
      {
        success: true,
        message:
          "The withdrawal quote was created successfully.",
        quote,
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
      "[WITHDRAW_QUOTE_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
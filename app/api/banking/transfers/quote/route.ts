import {
  createTransferQuote,
} from "@/lib/transfers/quote-service";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  transferQuoteSchema,
} from "@/lib/transfers/validation";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();

    const body = await request
      .json()
      .catch(() => null);

    const parsedBody =
      transferQuoteSchema.safeParse(body);

    if (!parsedBody.success) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "INVALID_TRANSFER_QUOTE_INPUT",
          message:
            "The transfer information is invalid.",
          fieldErrors:
            parsedBody.error.flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const quote =
      await createTransferQuote({
        userId: user.id,
        sourceAccountId:
          parsedBody.data
            .sourceAccountId,
        recipientAccountId:
          parsedBody.data
            .recipientAccountId,
        amount:
          parsedBody.data.amount,
        currency:
          parsedBody.data.currency,
      });

    return createKycJsonResponse({
      success: true,
      quote,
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
      "[TRANSFER_QUOTE_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

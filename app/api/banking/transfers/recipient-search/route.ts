import {
  searchEligibleRecipients,
} from "@/lib/transfers/recipient-queries";
import {
  serializeRecipientSearchResult,
} from "@/lib/transfers/serializers";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  recipientSearchSchema,
} from "@/lib/transfers/validation";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);

    const parsedQuery =
      recipientSearchSchema.safeParse({
        q: url.searchParams.get("q"),
      });

    if (!parsedQuery.success) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "INVALID_RECIPIENT_SEARCH",
          message:
            "Enter at least three characters to search for a Novera user.",
          fieldErrors:
            parsedQuery.error.flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const records =
      await searchEligibleRecipients(
        user.id,
        parsedQuery.data.q,
      );

    const recipients = records
      .map(serializeRecipientSearchResult)
      .filter(
        (
          recipient,
        ): recipient is NonNullable<
          typeof recipient
        > => recipient !== null,
      );

    return createKycJsonResponse({
      success: true,
      recipients,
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
      "[TRANSFER_RECIPIENT_SEARCH_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

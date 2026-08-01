import {
  getAccountsPageData,
} from "@/lib/accounts/service";
import {
  AccountsServiceError,
} from "@/lib/accounts/types";
import {
  accountsAnalyticsQuerySchema,
} from "@/lib/accounts/validation";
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
      accountsAnalyticsQuerySchema.safeParse({
        period:
          url.searchParams.get("period") ??
          undefined,
        currency:
          url.searchParams.get("currency") ??
          undefined,
        accountId:
          url.searchParams.get("accountId") ??
          undefined,
      });

    if (!parsedQuery.success) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "INVALID_ACCOUNTS_ANALYTICS_QUERY",
          message:
            "The account analytics request contains invalid parameters.",
          fieldErrors:
            parsedQuery.error.flatten().fieldErrors,
        },
        422,
      );
    }

    /*
     * The current analytics service aggregates all customer accounts.
     * The accountId parameter is accepted for forward compatibility.
     */
    const data = await getAccountsPageData({
      userId: user.id,
      period: parsedQuery.data.period,
      currency: parsedQuery.data.currency,
      transactionLimit: 1,
      accountLimit: 100,
    });

    return createKycJsonResponse({
      success: true,
      period: data.period,
      currency: data.overview.currency,
      overview: data.overview,
      generatedAt: data.generatedAt,
    });
  } catch (error) {
    if (error instanceof AccountsServiceError) {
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
      "[ACCOUNTS_ANALYTICS_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

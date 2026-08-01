import {
  getAccountsPageData,
} from "@/lib/accounts/service";
import {
  AccountsServiceError,
} from "@/lib/accounts/types";
import {
  accountsOverviewQuerySchema,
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
      accountsOverviewQuerySchema.safeParse({
        period:
          url.searchParams.get("period") ??
          undefined,
        currency:
          url.searchParams.get("currency") ??
          undefined,
        transactionLimit:
          url.searchParams.get(
            "transactionLimit",
          ) ?? undefined,
        accountLimit:
          url.searchParams.get(
            "accountLimit",
          ) ?? undefined,
      });

    if (!parsedQuery.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_ACCOUNTS_QUERY",
          message:
            "The accounts overview request contains invalid parameters.",
          fieldErrors:
            parsedQuery.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const data = await getAccountsPageData({
      userId: user.id,
      period: parsedQuery.data.period,
      currency: parsedQuery.data.currency,
      transactionLimit:
        parsedQuery.data.transactionLimit,
      accountLimit:
        parsedQuery.data.accountLimit,
    });

    return createKycJsonResponse({
      success: true,
      data,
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
      "[ACCOUNTS_OVERVIEW_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

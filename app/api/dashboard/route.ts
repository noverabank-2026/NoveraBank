import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  DashboardServiceError,
  getDashboardData,
} from "@/lib/dashboard/service";
import {
  dashboardQuerySchema,
} from "@/lib/dashboard/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * GET /api/dashboard
 *
 * Returns all data required by the authenticated customer's dashboard:
 * user profile, primary account, IBAN, balances, accounts, transactions,
 * cards, KYC status and unread notification count.
 */
export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser = await requireKycUser();
    const url = new URL(request.url);

    const parsedQuery = dashboardQuerySchema.safeParse({
      transactionLimit:
        url.searchParams.get("transactionLimit") ?? undefined,
      accountLimit:
        url.searchParams.get("accountLimit") ?? undefined,
      cardLimit:
        url.searchParams.get("cardLimit") ?? undefined,
    });

    if (!parsedQuery.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_DASHBOARD_QUERY",
          message:
            "The dashboard request contains invalid parameters.",
          fieldErrors:
            parsedQuery.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const data = await getDashboardData({
      userId: authenticatedUser.id,
      ensurePrimaryAccount: true,
      transactionLimit:
        parsedQuery.data.transactionLimit,
      accountLimit:
        parsedQuery.data.accountLimit,
      cardLimit:
        parsedQuery.data.cardLimit,
    });

    return createKycJsonResponse({
      success: true,
      data,
    });
  } catch (error) {
    if (error instanceof DashboardServiceError) {
      return createKycJsonResponse(
        {
          success: false,
          code: error.code,
          message: error.message,
        },
        error.status,
      );
    }

    console.error("[DASHBOARD_API_ERROR]", error);

    return handleKycRouteError(error);
  }
}

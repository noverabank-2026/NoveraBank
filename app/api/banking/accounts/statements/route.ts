import {
  accountIdSchema,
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
    await requireKycUser();

    const url = new URL(request.url);
    const rawAccountId =
      url.searchParams.get("accountId");

    if (rawAccountId) {
      const parsedAccountId =
        accountIdSchema.safeParse(
          rawAccountId,
        );

      if (!parsedAccountId.success) {
        return createKycJsonResponse(
          {
            success: false,
            code: "INVALID_ACCOUNT_ID",
            message:
              "The account identifier is invalid.",
          },
          422,
        );
      }
    }

    /*
     * No AccountStatement model exists in the current banking schema.
     * Returning an empty collection keeps the route stable until statement
     * generation and secure PDF storage are introduced.
     */
    return createKycJsonResponse({
      success: true,
      statements: [],
      message:
        "No account statements are available yet.",
    });
  } catch (error) {
    console.error(
      "[ACCOUNT_STATEMENTS_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

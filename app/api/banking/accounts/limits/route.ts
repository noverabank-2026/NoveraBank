import {
  getCustomerAccountByPublicId,
} from "@/lib/accounts/queries";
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
    const user = await requireKycUser();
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

      const account =
        await getCustomerAccountByPublicId({
          userId: user.id,
          accountId: parsedAccountId.data,
        });

      if (!account) {
        return createKycJsonResponse(
          {
            success: false,
            code: "ACCOUNT_NOT_FOUND",
            message:
              "The requested account was not found.",
          },
          404,
        );
      }
    }

    /*
     * The current Prisma schema has no dedicated AccountLimit model.
     * The API returns a stable empty result instead of inventing limits.
     */
    return createKycJsonResponse({
      success: true,
      limits: [],
      message:
        "No account limits are configured yet.",
    });
  } catch (error) {
    console.error(
      "[ACCOUNT_LIMITS_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

import {
  getCustomerAccountByPublicId,
} from "@/lib/accounts/queries";
import {
  serializeAccountList,
} from "@/lib/accounts/serializers";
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

type RouteContext = {
  params: Promise<{
    accountId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const params = await context.params;

    const parsedAccountId =
      accountIdSchema.safeParse(
        params.accountId,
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

    const [serializedAccount] =
      serializeAccountList([account]);

    return createKycJsonResponse({
      success: true,
      account: serializedAccount,
    });
  } catch (error) {
    console.error(
      "[ACCOUNT_DETAILS_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

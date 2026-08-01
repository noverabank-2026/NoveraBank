import {
  getEligibleSourceAccounts,
} from "@/lib/transfers/account-queries";
import {
  serializeSourceAccount,
} from "@/lib/transfers/serializers";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();

    const accounts =
      await getEligibleSourceAccounts(user.id);

    return createKycJsonResponse({
      success: true,
      accounts: accounts.map(
        serializeSourceAccount,
      ),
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
      "[TRANSFER_ELIGIBLE_ACCOUNTS_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

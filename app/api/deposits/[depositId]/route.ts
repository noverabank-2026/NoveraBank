import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getCustomerDeposit,
} from "@/lib/deposits/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    depositId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { depositId } =
      await context.params;

    const normalizedDepositId =
      depositId.trim();

    if (!normalizedDepositId) {
      return createKycJsonResponse(
        {
          success: false,
          code: "DEPOSIT_ID_REQUIRED",
          message:
            "The deposit ID is required.",
        },
        422,
      );
    }

    const deposit =
      await getCustomerDeposit({
        userId: user.id,
        depositId:
          normalizedDepositId,
      });

    if (!deposit) {
      return createKycJsonResponse(
        {
          success: false,
          code: "DEPOSIT_NOT_FOUND",
          message:
            "The deposit request was not found.",
        },
        404,
      );
    }

    return createKycJsonResponse({
      success: true,
      deposit,
    });
  } catch (error: unknown) {
    console.error(
      "[DEPOSIT_DETAIL_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

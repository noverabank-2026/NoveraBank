import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

import {
  deleteWithdrawalDestination,
} from "@/lib/withdraw/destinations/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    destinationId: string;
  }>;
};

export async function POST(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { destinationId } = await context.params;

    await deleteWithdrawalDestination({
      userId: user.id,
      destinationId,
    });

    return createKycJsonResponse({
      success: true,
      message:
        "Withdrawal destination deactivated successfully.",
    });
  } catch (error) {
    console.error(
      "[WITHDRAW_DESTINATION_DEACTIVATE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

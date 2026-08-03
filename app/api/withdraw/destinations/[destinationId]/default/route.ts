import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

import {
  setDefaultWithdrawalDestination,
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

    const destination =
      await setDefaultWithdrawalDestination({
        userId: user.id,
        destinationId,
      });

    return createKycJsonResponse({
      success: true,
      message:
        "Default withdrawal destination updated.",
      destination,
    });
  } catch (error) {
    console.error(
      "[WITHDRAW_DESTINATION_DEFAULT_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

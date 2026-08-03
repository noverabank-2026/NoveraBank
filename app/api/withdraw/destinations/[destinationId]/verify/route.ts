import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

import {
  verifyWithdrawalDestination,
} from "@/lib/withdraw/destinations/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    destinationId: string;
  }>;
};

type VerificationRequestBody = {
  confirmed?: boolean;
};

export async function POST(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const authenticatedUser = await requireKycUser();

    const { destinationId } = await context.params;

    const normalizedDestinationId =
      destinationId?.trim();

    if (!normalizedDestinationId) {
      return createKycJsonResponse(
        {
          success: false,
          code: "DESTINATION_ID_REQUIRED",
          message:
            "A valid withdrawal destination identifier is required.",
        },
        422,
      );
    }

    const body = (await request
      .json()
      .catch(() => null)) as
      | VerificationRequestBody
      | null;

    if (!body || body.confirmed !== true) {
      return createKycJsonResponse(
        {
          success: false,
          code: "CONFIRMATION_REQUIRED",
          message:
            "Destination verification confirmation is required.",
        },
        422,
      );
    }

    const destination =
      await verifyWithdrawalDestination({
        userId: authenticatedUser.id,
        destinationId:
          normalizedDestinationId,
      });

    return createKycJsonResponse({
      success: true,
      message:
        "Withdrawal destination verified successfully.",
      destination,
    });
  } catch (error: unknown) {
    console.error(
      "[WITHDRAW_DESTINATION_VERIFY_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
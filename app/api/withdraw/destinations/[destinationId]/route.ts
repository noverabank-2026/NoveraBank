import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

import {
  getDestinationById,
} from "@/lib/withdraw/destinations/queries";
import {
  deleteWithdrawalDestination,
  updateWithdrawalDestination,
} from "@/lib/withdraw/destinations/service";
import {
  serializeWithdrawalDestination,
} from "@/lib/withdraw/destinations/serializers";
import {
  updateWithdrawalDestinationSchema,
} from "@/lib/withdraw/destinations/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    destinationId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { destinationId } = await context.params;

    const destination = await getDestinationById({
      userId: user.id,
      destinationId,
    });

    if (!destination) {
      return createKycJsonResponse(
        {
          success: false,
          code: "DESTINATION_NOT_FOUND",
          message:
            "The withdrawal destination was not found.",
        },
        404,
      );
    }

    return createKycJsonResponse({
      success: true,
      destination:
        serializeWithdrawalDestination(destination),
    });
  } catch (error) {
    console.error(
      "[WITHDRAW_DESTINATION_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { destinationId } = await context.params;
    const body = await request.json().catch(() => null);

    const parsed =
      updateWithdrawalDestinationSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the withdrawal destination details.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const destination =
      await updateWithdrawalDestination({
        userId: user.id,
        destinationId,
        input: parsed.data,
      });

    return createKycJsonResponse({
      success: true,
      message:
        "Withdrawal destination updated successfully.",
      destination,
    });
  } catch (error) {
    console.error(
      "[WITHDRAW_DESTINATION_PATCH_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

export async function DELETE(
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
        "Withdrawal destination removed successfully.",
    });
  } catch (error) {
    console.error(
      "[WITHDRAW_DESTINATION_DELETE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

import {
  TransactionStatus,
} from "@prisma/client";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  DepositLifecycleStatus,
} from "@/lib/deposits/enums";
import {
  getDepositById,
} from "@/lib/deposits/queries";
import {
  parseDepositMetadata,
  serializeDeposit,
  toJsonInput,
} from "@/lib/deposits/serializers";
import {
  confirmDepositSchema,
} from "@/lib/deposits/validation";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    depositId: string;
  }>;
};

export async function POST(
  request: Request,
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

    const body = await request
      .json()
      .catch(() => null);

    if (body === null) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_JSON",
          message:
            "The request body is not valid JSON.",
        },
        400,
      );
    }

    const parsed =
      confirmDepositSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "CONFIRMATION_REQUIRED",
          message:
            "Cancellation confirmation is required.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const deposit =
      await getDepositById({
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

    const metadata =
      parseDepositMetadata(
        deposit.metadata,
      );

    const cancellable =
      metadata.lifecycleStatus ===
        DepositLifecycleStatus.CREATED ||
      metadata.lifecycleStatus ===
        DepositLifecycleStatus.AWAITING_PAYMENT;

    if (!cancellable) {
      return createKycJsonResponse(
        {
          success: false,
          code: "DEPOSIT_NOT_CANCELLABLE",
          message:
            "This deposit request can no longer be cancelled.",
        },
        409,
      );
    }

    const updatedMetadata = {
      ...metadata,
      lifecycleStatus:
        DepositLifecycleStatus.CANCELLED,
    };

    const updated =
      await prisma.deposit.update({
        where: {
          id: deposit.id,
        },
        data: {
          status:
            TransactionStatus.CANCELLED,
          metadata:
            toJsonInput(
              updatedMetadata,
            ),
        },
      });

    return createKycJsonResponse({
      success: true,
      message:
        "The deposit request was cancelled successfully.",
      deposit:
        serializeDeposit(updated),
    });
  } catch (error: unknown) {
    console.error(
      "[DEPOSIT_CANCEL_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

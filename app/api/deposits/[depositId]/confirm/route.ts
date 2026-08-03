import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  notifyDepositProofSubmitted,
} from "@/lib/deposits/notifications";
import {
  submitDepositProof,
} from "@/lib/deposits/proof";
import {
  confirmDepositSchema,
} from "@/lib/deposits/validation";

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
            "Deposit confirmation is required.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const deposit =
      await submitDepositProof({
        userId: user.id,
        depositId:
          normalizedDepositId,
      });

    try {
      await notifyDepositProofSubmitted({
        userId: user.id,
        depositId: deposit.id,
        publicId: deposit.publicId,
        reference: deposit.reference,
      });
    } catch (notificationError) {
      console.error(
        "[DEPOSIT_PROOF_SUBMITTED_NOTIFICATION_ERROR]",
        notificationError,
      );
    }

    return createKycJsonResponse({
      success: true,
      message:
        "Your payment proof was submitted successfully. The deposit is awaiting verification.",
      lifecycleStatus:
        deposit.lifecycleStatus,
      proofStatus:
        deposit.proof.status,
      deposit,
    });
  } catch (error: unknown) {
    console.error(
      "[DEPOSIT_CONFIRM_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  attachDepositProof,
} from "@/lib/deposits/proof";
import {
  depositProofSchema,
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
      depositProofSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the payment proof details.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const deposit =
      await attachDepositProof({
        userId: user.id,
        depositId:
          normalizedDepositId,
        proof: parsed.data,
      });

    return createKycJsonResponse({
      success: true,
      message:
        "The payment proof was attached successfully.",
      proof: deposit.proof,
      deposit,
    });
  } catch (error: unknown) {
    console.error(
      "[DEPOSIT_PROOF_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

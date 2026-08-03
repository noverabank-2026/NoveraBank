import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  evaluateLoanEligibility,
} from "@/lib/loans/eligibility";
import {
  loanApplicationSchema,
} from "@/lib/loans/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();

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
      loanApplicationSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the loan application details.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const eligibility =
      await evaluateLoanEligibility({
        userId: user.id,
        input: parsed.data,
      });

    return createKycJsonResponse({
      success: true,
      eligibility,
    });
  } catch (error: unknown) {
    console.error(
      "[LOAN_ELIGIBILITY_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getUserLoanById,
} from "@/lib/loans/queries";
import {
  serializeLoan,
} from "@/lib/loans/serializers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    loanId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { loanId } =
      await context.params;

    const loan =
      await getUserLoanById({
        userId: user.id,
        loanId,
      });

    if (!loan) {
      return createKycJsonResponse(
        {
          success: false,
          code: "LOAN_NOT_FOUND",
          message:
            "The loan was not found.",
        },
        404,
      );
    }

    return createKycJsonResponse({
      success: true,
      loan: {
        ...serializeLoan(loan),
        applicationId:
          loan.applicationId,
        disbursementAccountId:
          loan.disbursementAccountId,
        firstPaymentDate:
          loan.firstPaymentDate?.toISOString() ??
          null,
        disbursedAt:
          loan.disbursedAt?.toISOString() ??
          null,
        maturityDate:
          loan.maturityDate?.toISOString() ??
          null,
        closedAt:
          loan.closedAt?.toISOString() ??
          null,
        defaultedAt:
          loan.defaultedAt?.toISOString() ??
          null,
        metadata: null,
      },
    });
  } catch (error: unknown) {
    console.error(
      "[LOAN_DETAIL_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

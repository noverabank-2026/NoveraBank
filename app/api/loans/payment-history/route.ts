import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);
    const loanId =
      url.searchParams
        .get("loanId")
        ?.trim() || null;

    const payments =
      await prisma.loanPayment.findMany({
        where: {
          loan: {
            userId: user.id,
            ...(loanId
              ? {
                  OR: [
                    { id: loanId },
                    { publicId: loanId },
                    {
                      loanNumber:
                        loanId,
                    },
                  ],
                }
              : {}),
          },
        },
        orderBy: {
          paidAt: "desc",
        },
      });

    return createKycJsonResponse({
      success: true,
      payments: payments.map(
        (payment) => ({
          id: payment.id,
          loanId: payment.loanId,
          installmentId:
            payment.installmentId,
          transactionId:
            payment.transactionId,
          amount: Number(
            payment.amount.toString(),
          ),
          currency: payment.currency,
          principalAmount: Number(
            payment.principalAmount.toString(),
          ),
          interestAmount: Number(
            payment.interestAmount.toString(),
          ),
          feeAmount: Number(
            payment.feeAmount.toString(),
          ),
          paidAt:
            payment.paidAt.toISOString(),
        }),
      ),
    });
  } catch (error: unknown) {
    console.error(
      "[LOAN_PAYMENT_HISTORY_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

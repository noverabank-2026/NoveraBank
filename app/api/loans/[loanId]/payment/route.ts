import { z } from "zod";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  recordLoanPayment,
} from "@/lib/loans/payment";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    loanId: string;
  }>;
};

const paymentSchema = z
  .object({
    accountId: z.string().trim().min(1),
    amount: z.coerce
      .number()
      .finite()
      .positive(),
    idempotencyKey: z
      .string()
      .trim()
      .min(16)
      .max(160),
  })
  .strict();

export async function POST(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { loanId } =
      await context.params;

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
      paymentSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the loan payment details.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const payment =
      await recordLoanPayment({
        userId: user.id,
        loanId,
        ...parsed.data,
      });

    return createKycJsonResponse(
      {
        success: true,
        message:
          "The loan payment was completed successfully.",
        payment: {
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
        },
      },
      201,
    );
  } catch (error: unknown) {
    console.error(
      "[LOAN_DETAIL_PAYMENT_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

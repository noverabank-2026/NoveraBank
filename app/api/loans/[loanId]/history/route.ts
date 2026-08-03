import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { prisma } from "@/lib/prisma";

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
      await prisma.loan.findFirst({
        where: {
          userId: user.id,
          OR: [
            { id: loanId },
            { publicId: loanId },
            { loanNumber: loanId },
          ],
        },
        include: {
          application: {
            include: {
              decisions: true,
            },
          },
          installments: true,
          payments: true,
        },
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

    const events: Array<{
      id: string;
      loanId: string | null;
      applicationId: string | null;
      type: string;
      title: string;
      description: string | null;
      occurredAt: string;
      applicationStatus?: string;
      loanStatus?: string;
      installmentStatus?: string;
      amount?: number;
      currency?: string;
      reference?: string;
    }> = [
      {
        id: `application-${loan.application.id}`,
        loanId: loan.id,
        applicationId:
          loan.application.id,
        type:
          "APPLICATION_CREATED",
        title:
          "Loan application created",
        description: null,
        occurredAt:
          loan.application.createdAt.toISOString(),
        applicationStatus:
          loan.application.status,
      },
      {
        id: `loan-${loan.id}`,
        loanId: loan.id,
        applicationId:
          loan.applicationId,
        type: "LOAN_CREATED",
        title: "Loan created",
        description: null,
        occurredAt:
          loan.createdAt.toISOString(),
        loanStatus: loan.status,
        reference:
          loan.loanNumber,
      },
    ];

    for (const decision of loan.application.decisions) {
      events.push({
        id: `decision-${decision.id}`,
        loanId: loan.id,
        applicationId:
          loan.applicationId,
        type:
          "APPLICATION_STATUS_CHANGED",
        title:
          `Application decision: ${decision.decision}`,
        description:
          decision.reason,
        occurredAt:
          decision.createdAt.toISOString(),
        applicationStatus:
          loan.application.status,
        reference:
          loan.loanNumber,
      });
    }

    for (const installment of loan.installments) {
      events.push({
        id: `installment-${installment.id}`,
        loanId: loan.id,
        applicationId:
          loan.applicationId,
        type:
          "INSTALLMENT_STATUS_CHANGED",
        title:
          `Installment ${installment.installmentNumber}`,
        description: null,
        occurredAt:
          installment.updatedAt.toISOString(),
        installmentStatus:
          installment.status,
        amount: Number(
          installment.totalDue.toString(),
        ),
        currency: loan.currency,
        reference:
          loan.loanNumber,
      });
    }

    for (const payment of loan.payments) {
      events.push({
        id: `payment-${payment.id}`,
        loanId: loan.id,
        applicationId:
          loan.applicationId,
        type: "PAYMENT_RECORDED",
        title:
          "Loan payment recorded",
        description: null,
        occurredAt:
          payment.paidAt.toISOString(),
        amount: Number(
          payment.amount.toString(),
        ),
        currency:
          payment.currency,
        reference:
          loan.loanNumber,
      });
    }

    events.sort(
      (left, right) =>
        new Date(right.occurredAt).getTime() -
        new Date(left.occurredAt).getTime(),
    );

    return createKycJsonResponse({
      success: true,
      events,
    });
  } catch (error: unknown) {
    console.error(
      "[LOAN_DETAIL_HISTORY_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

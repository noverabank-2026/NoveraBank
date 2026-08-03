import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type HistoryEvent = {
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
};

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

    const applicationId =
      url.searchParams
        .get("applicationId")
        ?.trim() || null;

    const [applications, loans] =
      await Promise.all([
        prisma.loanApplication.findMany({
          where: {
            userId: user.id,
            ...(applicationId
              ? {
                  OR: [
                    {
                      id: applicationId,
                    },
                    {
                      publicId:
                        applicationId,
                    },
                  ],
                }
              : {}),
          },
          include: {
            decisions: {
              orderBy: {
                createdAt: "asc",
              },
            },
          },
        }),
        prisma.loan.findMany({
          where: {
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
          include: {
            installments: true,
            payments: true,
          },
        }),
      ]);

    const events: HistoryEvent[] = [];

    for (const application of applications) {
      events.push({
        id: `application-created-${application.id}`,
        loanId: null,
        applicationId:
          application.id,
        type:
          "APPLICATION_CREATED",
        title:
          "Loan application created",
        description: null,
        occurredAt:
          application.createdAt.toISOString(),
        applicationStatus:
          application.status,
      });

      if (application.submittedAt) {
        events.push({
          id: `application-submitted-${application.id}`,
          loanId: null,
          applicationId:
            application.id,
          type:
            "APPLICATION_SUBMITTED",
          title:
            "Loan application submitted",
          description: null,
          occurredAt:
            application.submittedAt.toISOString(),
          applicationStatus:
            application.status,
        });
      }

      for (const decision of application.decisions) {
        events.push({
          id: `decision-${decision.id}`,
          loanId: null,
          applicationId:
            application.id,
          type:
            "APPLICATION_STATUS_CHANGED",
          title:
            `Application decision: ${decision.decision}`,
          description:
            decision.reason,
          occurredAt:
            decision.createdAt.toISOString(),
          applicationStatus:
            application.status,
        });
      }
    }

    for (const loan of loans) {
      events.push({
        id: `loan-created-${loan.id}`,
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
      });

      if (loan.disbursedAt) {
        events.push({
          id: `loan-disbursed-${loan.id}`,
          loanId: loan.id,
          applicationId:
            loan.applicationId,
          type: "LOAN_DISBURSED",
          title: "Loan disbursed",
          description: null,
          occurredAt:
            loan.disbursedAt.toISOString(),
          loanStatus: loan.status,
          amount: Number(
            loan.principalAmount.toString(),
          ),
          currency: loan.currency,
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
      "[LOAN_HISTORY_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

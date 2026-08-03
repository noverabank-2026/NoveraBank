import {
  LoanInstallmentStatus,
} from "@prisma/client";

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

function decimalToNumber(
  value: {
    toString(): string;
  },
): number {
  const parsedValue = Number(
    value.toString(),
  );

  return Number.isFinite(parsedValue)
    ? parsedValue
    : 0;
}

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();

    const { loanId } =
      await context.params;

    const normalizedLoanId =
      loanId.trim();

    if (!normalizedLoanId) {
      return createKycJsonResponse(
        {
          success: false,
          code: "LOAN_ID_REQUIRED",
          message:
            "The loan ID is required.",
        },
        422,
      );
    }

    const loan =
      await prisma.loan.findFirst({
        where: {
          userId: user.id,
          OR: [
            {
              id: normalizedLoanId,
            },
            {
              publicId:
                normalizedLoanId,
            },
            {
              loanNumber:
                normalizedLoanId,
            },
          ],
        },
        select: {
          id: true,
          publicId: true,
          loanNumber: true,
          currency: true,

          installments: {
            orderBy: [
              {
                installmentNumber:
                  "asc",
              },
              {
                dueDate: "asc",
              },
            ],

            select: {
              id: true,
              loanId: true,
              installmentNumber: true,
              dueDate: true,

              principalDue: true,
              interestDue: true,
              feeDue: true,
              totalDue: true,
              amountPaid: true,

              status: true,
              paidAt: true,

              createdAt: true,
              updatedAt: true,
            },
          },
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

    const installments =
      loan.installments.map(
        (installment) => {
          const principalDue =
            decimalToNumber(
              installment.principalDue,
            );

          const interestDue =
            decimalToNumber(
              installment.interestDue,
            );

          const feeDue =
            decimalToNumber(
              installment.feeDue,
            );

          const totalDue =
            decimalToNumber(
              installment.totalDue,
            );

          const amountPaid =
            decimalToNumber(
              installment.amountPaid,
            );

          const remainingAmount =
            Math.max(
              0,
              totalDue - amountPaid,
            );

          return {
            id: installment.id,
            loanId:
              installment.loanId,

            installmentNumber:
              installment.installmentNumber,

            dueDate:
              installment.dueDate.toISOString(),

            principalDue,
            interestDue,
            feeDue,
            totalDue,
            amountPaid,
            remainingAmount,

            status:
              installment.status,

            paidAt:
              installment.paidAt?.toISOString() ??
              null,

            createdAt:
              installment.createdAt.toISOString(),

            updatedAt:
              installment.updatedAt.toISOString(),
          };
        },
      );

    const paidInstallments =
      installments.filter(
        (installment) =>
          installment.status ===
          LoanInstallmentStatus.PAID,
      ).length;

    const waivedInstallments =
      installments.filter(
        (installment) =>
          installment.status ===
          LoanInstallmentStatus.WAIVED,
      ).length;

    const overdueInstallments =
      installments.filter(
        (installment) =>
          installment.status ===
            LoanInstallmentStatus.LATE ||
          installment.status ===
            LoanInstallmentStatus.DUE,
      ).length;

    const pendingInstallments =
      installments.filter(
        (installment) =>
          installment.status ===
            LoanInstallmentStatus.SCHEDULED ||
          installment.status ===
            LoanInstallmentStatus.DUE ||
          installment.status ===
            LoanInstallmentStatus.LATE ||
          installment.status ===
            LoanInstallmentStatus.PARTIALLY_PAID,
      ).length;

    const nextInstallment =
  installments.find(
    (item) =>
      item.status !==
        LoanInstallmentStatus.PAID &&
      item.status !==
        LoanInstallmentStatus.WAIVED,
  ) ?? null;

    const totalScheduled =
      installments.reduce(
        (total, installment) =>
          total +
          installment.totalDue,
        0,
      );

    const totalPrincipal =
      installments.reduce(
        (total, installment) =>
          total +
          installment.principalDue,
        0,
      );

    const totalInterest =
      installments.reduce(
        (total, installment) =>
          total +
          installment.interestDue,
        0,
      );

    const totalFees =
      installments.reduce(
        (total, installment) =>
          total +
          installment.feeDue,
        0,
      );

    const totalPaid =
      installments.reduce(
        (total, installment) =>
          total +
          installment.amountPaid,
        0,
      );

    const remainingScheduled =
      Math.max(
        0,
        totalScheduled - totalPaid,
      );

    const repaymentProgress =
      totalScheduled > 0
        ? Math.min(
            100,
            Math.max(
              0,
              (totalPaid /
                totalScheduled) *
                100,
            ),
          )
        : 0;

    return createKycJsonResponse({
      success: true,

      loan: {
        id: loan.id,
        publicId: loan.publicId,
        loanNumber:
          loan.loanNumber,
        currency: loan.currency,
      },

      installments,

      summary: {
        loanId: loan.id,
        loanPublicId:
          loan.publicId,
        loanNumber:
          loan.loanNumber,
        currency: loan.currency,

        installmentCount:
          installments.length,

        paidInstallments,
        waivedInstallments,
        overdueInstallments,
        pendingInstallments,

        totalPrincipal,
        totalInterest,
        totalFees,
        totalScheduled,
        totalPaid,
        remainingScheduled,

        repaymentProgress,

        nextInstallment,
      },
    });
  } catch (error: unknown) {
    console.error(
      "[LOAN_SCHEDULE_GET_ERROR]",
      error,
    );

    return handleKycRouteError(
      error,
    );
  }
}
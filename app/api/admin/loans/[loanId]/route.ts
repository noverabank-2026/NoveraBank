import {
  NextRequest,
  NextResponse,
} from "next/server";

import { requireAdmin } from "@/lib/admin/require-admin";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    loanId: string;
  }>;
};

function jsonResponse<T>(
  body: T,
  status = 200,
): NextResponse<T> {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}

export async function GET(
  _request: NextRequest,
  context: RouteContext,
): Promise<Response> {
  try {
    await requireAdmin({
      permissions: ["ADMIN_DASHBOARD_VIEW"],
      requireAllPermissions: true,
      loginRedirect: "/admin/login",
      forbiddenRedirect:
        "/admin/login?error=access-denied",
    });

    const { loanId } = await context.params;

    if (!loanId?.trim()) {
      return jsonResponse(
        {
          success: false,
          code: "LOAN_ID_REQUIRED",
          message:
            "A valid loan application identifier is required.",
        },
        400,
      );
    }

    const application =
      await prisma.loanApplication.findFirst({
        where: {
          OR: [
            {
              id: loanId,
            },
            {
              publicId: loanId,
            },
          ],
        },
        include: {
          user: {
            select: {
              id: true,
              publicId: true,
              firstName: true,
              middleName: true,
              lastName: true,
              email: true,
              phone: true,
              countryCode: true,
              status: true,
              profile: {
                select: {
                  occupation: true,
                  employerName: true,
                  annualIncome: true,
                  incomeCurrency: true,
                  riskLevel: true,
                },
              },
              accounts: {
                where: {
                  status: "ACTIVE",
                },
                select: {
                  id: true,
                  publicId: true,
                  displayName: true,
                  iban: true,
                  currency: true,
                  availableBalance: true,
                  currentBalance: true,
                },
                orderBy: {
                  createdAt: "asc",
                },
              },
            },
          },
          documents: {
            orderBy: {
              createdAt: "desc",
            },
            select: {
              id: true,
              type: true,
              fileName: true,
              mimeType: true,
              status: true,
              rejectionReason: true,
              createdAt: true,
              updatedAt: true,
            },
          },
          decisions: {
            orderBy: {
              createdAt: "desc",
            },
            select: {
              id: true,
              decidedById: true,
              decision: true,
              riskScore: true,
              creditScore: true,
              approvedAmount: true,
              interestRate: true,
              termMonths: true,
              reason: true,
              createdAt: true,
            },
          },
          loan: {
            include: {
              disbursementAccount: {
                select: {
                  id: true,
                  publicId: true,
                  displayName: true,
                  iban: true,
                  currency: true,
                },
              },
              _count: {
                select: {
                  installments: true,
                  payments: true,
                },
              },
            },
          },
        },
      });

    if (!application) {
      return jsonResponse(
        {
          success: false,
          code: "LOAN_NOT_FOUND",
          message:
            "The loan application was not found.",
        },
        404,
      );
    }

    return jsonResponse({
      success: true,
      loan: {
        id: application.id,
        publicId: application.publicId,
        reference: application.publicId,
        type: application.type,
        status: application.status,
        requestedAmount:
          application.requestedAmount.toString(),
        approvedAmount:
          application.approvedAmount?.toString() ??
          null,
        currency: application.currency,
        requestedTermMonths:
          application.requestedTermMonths,
        approvedTermMonths:
          application.approvedTermMonths,
        approvedInterestRate:
          application.approvedInterestRate?.toString() ??
          null,
        purpose: application.purpose,
        employmentStatus:
          application.employmentStatus,
        employerName: application.employerName,
        monthlyIncome:
          application.monthlyIncome?.toString() ??
          null,
        monthlyExpenses:
          application.monthlyExpenses?.toString() ??
          null,
        existingDebt:
          application.existingDebt?.toString() ??
          null,
        creditScore: application.creditScore,
        riskScore: application.riskScore,
        submittedAt:
          application.submittedAt?.toISOString() ??
          application.createdAt.toISOString(),
        reviewedAt:
          application.reviewedAt?.toISOString() ??
          null,
        approvedAt:
          application.approvedAt?.toISOString() ??
          null,
        rejectedAt:
          application.rejectedAt?.toISOString() ??
          null,
        rejectionCode:
          application.rejectionCode,
        rejectionReason:
          application.rejectionReason,
        expiresAt:
          application.expiresAt?.toISOString() ??
          null,
        createdAt:
          application.createdAt.toISOString(),
        updatedAt:
          application.updatedAt.toISOString(),

        customer: {
          id: application.user.id,
          publicId:
            application.user.publicId,
          firstName:
            application.user.firstName,
          middleName:
            application.user.middleName,
          lastName:
            application.user.lastName,
          fullName: [
            application.user.firstName,
            application.user.middleName,
            application.user.lastName,
          ]
            .filter(Boolean)
            .join(" "),
          email: application.user.email,
          phone: application.user.phone,
          countryCode:
            application.user.countryCode,
          status: application.user.status,
          profile: application.user
            .profile
            ? {
                occupation:
                  application.user
                    .profile.occupation,
                employerName:
                  application.user
                    .profile
                    .employerName,
                annualIncome:
                  application.user
                    .profile
                    .annualIncome?.toString() ??
                  null,
                incomeCurrency:
                  application.user
                    .profile
                    .incomeCurrency,
                riskLevel:
                  application.user
                    .profile.riskLevel,
              }
            : null,
          accounts:
            application.user.accounts.map(
              (account) => ({
                ...account,
                availableBalance:
                  account.availableBalance.toString(),
                currentBalance:
                  account.currentBalance.toString(),
              }),
            ),
        },

        documents:
          application.documents.map(
            (document) => ({
              ...document,
              createdAt:
                document.createdAt.toISOString(),
              updatedAt:
                document.updatedAt.toISOString(),
            }),
          ),

        decisions:
          application.decisions.map(
            (decision) => ({
              ...decision,
              approvedAmount:
                decision.approvedAmount?.toString() ??
                null,
              interestRate:
                decision.interestRate?.toString() ??
                null,
              createdAt:
                decision.createdAt.toISOString(),
            }),
          ),

        fundedLoan: application.loan
          ? {
              id: application.loan.id,
              publicId:
                application.loan.publicId,
              loanNumber:
                application.loan.loanNumber,
              status: application.loan.status,
              principalAmount:
                application.loan.principalAmount.toString(),
              outstandingPrincipal:
                application.loan.outstandingPrincipal.toString(),
              annualInterestRate:
                application.loan.annualInterestRate.toString(),
              annualPercentageRate:
                application.loan.annualPercentageRate?.toString() ??
                null,
              installmentAmount:
                application.loan.installmentAmount.toString(),
              totalRepayable:
                application.loan.totalRepayable.toString(),
              termMonths:
                application.loan.termMonths,
              disbursedAt:
                application.loan.disbursedAt?.toISOString() ??
                null,
              firstPaymentDate:
                application.loan.firstPaymentDate?.toISOString() ??
                null,
              maturityDate:
                application.loan.maturityDate?.toISOString() ??
                null,
              nextPaymentDate:
                application.loan.nextPaymentDate?.toISOString() ??
                null,
              disbursementAccount:
                application.loan
                  .disbursementAccount,
              installmentCount:
                application.loan._count
                  .installments,
              paymentCount:
                application.loan._count
                  .payments,
            }
          : null,
      },
    });
  } catch (error) {
    console.error(
      "[ADMIN_LOAN_DETAILS_ERROR]",
      error,
    );

    return jsonResponse(
      {
        success: false,
        code: "SERVICE_UNAVAILABLE",
        message:
          "The loan application could not be loaded.",
      },
      503,
    );
  }
}
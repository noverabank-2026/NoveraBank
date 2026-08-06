import {
  LoanApplicationStatus,
  Prisma,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { z } from "zod";

import { requireAdmin } from "@/lib/admin/require-admin";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const querySchema = z.object({
  search: z.string().trim().max(160).optional(),
  status: z
    .nativeEnum(LoanApplicationStatus)
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const loanApplicationListInclude = {
  user: {
    select: {
      firstName: true,
      middleName: true,
      lastName: true,
      email: true,
    },
  },
  _count: {
    select: {
      documents: true,
      decisions: true,
    },
  },
} satisfies Prisma.LoanApplicationInclude;

type LoanApplicationListRecord =
  Prisma.LoanApplicationGetPayload<{
    include: typeof loanApplicationListInclude;
  }>;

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

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function serializeLoanApplication(
  application: LoanApplicationListRecord,
) {
  return {
    id: application.id,
    publicId: application.publicId,
    reference: application.publicId,
    customerName: [
      application.user.firstName,
      application.user.middleName,
      application.user.lastName,
    ]
      .filter(Boolean)
      .join(" "),
    customerEmail: application.user.email,
    type: application.type,
    status: application.status,
    requestedAmount:
      application.requestedAmount.toString(),
    approvedAmount:
      application.approvedAmount?.toString() ?? null,
    currency: application.currency,
    termMonths:
      application.approvedTermMonths ??
      application.requestedTermMonths,
    requestedTermMonths:
      application.requestedTermMonths,
    approvedTermMonths:
      application.approvedTermMonths,
    approvedInterestRate:
      application.approvedInterestRate?.toString() ?? null,
    purpose: application.purpose,
    employmentStatus:
      application.employmentStatus,
    employerName: application.employerName,
    monthlyIncome:
      application.monthlyIncome?.toString() ?? null,
    monthlyExpenses:
      application.monthlyExpenses?.toString() ?? null,
    existingDebt:
      application.existingDebt?.toString() ?? null,
    creditScore: application.creditScore,
    riskScore: application.riskScore,
    submittedAt:
      application.submittedAt?.toISOString() ??
      application.createdAt.toISOString(),
    reviewedAt:
      application.reviewedAt?.toISOString() ?? null,
    approvedAt:
      application.approvedAt?.toISOString() ?? null,
    rejectedAt:
      application.rejectedAt?.toISOString() ?? null,
    rejectionCode: application.rejectionCode,
    rejectionReason:
      application.rejectionReason,
    expiresAt:
      application.expiresAt?.toISOString() ?? null,
    createdAt:
      application.createdAt.toISOString(),
    updatedAt:
      application.updatedAt.toISOString(),
    documentCount:
      application._count.documents,
    decisionCount:
      application._count.decisions,
  };
}

export async function GET(
  request: NextRequest,
): Promise<Response> {
  try {
    await requireAdmin({
      permissions: ["ADMIN_DASHBOARD_VIEW"],
      requireAllPermissions: true,
      loginRedirect: "/admin/login",
      forbiddenRedirect:
        "/admin/login?error=access-denied",
    });

    const url = new URL(request.url);

    const parsedQuery = querySchema.safeParse({
      search:
        url.searchParams.get("search") || undefined,
      status:
        url.searchParams.get("status") || undefined,
      page:
        url.searchParams.get("page") || undefined,
      limit:
        url.searchParams.get("limit") || undefined,
    });

    if (!parsedQuery.success) {
      return jsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            parsedQuery.error.issues[0]?.message ??
            "Review the request filters.",
        },
        422,
      );
    }

    const { search, status, page, limit } =
      parsedQuery.data;

    const searchFilters: Prisma.LoanApplicationWhereInput[] =
      search
        ? [
            ...(isUuid(search)
              ? [
                  {
                    publicId: {
                      equals: search,
                    },
                  } satisfies Prisma.LoanApplicationWhereInput,
                ]
              : []),
            {
              user: {
                is: {
                  firstName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
            {
              user: {
                is: {
                  lastName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
            {
              user: {
                is: {
                  email: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
          ]
        : [];

    const where: Prisma.LoanApplicationWhereInput = {
      ...(status ? { status } : {}),
      ...(searchFilters.length > 0
        ? {
            OR: searchFilters,
          }
        : {}),
    };

    const [applications, total, summary] =
      await Promise.all([
        prisma.loanApplication.findMany({
          where,
          orderBy: [
            {
              submittedAt: "desc",
            },
            {
              createdAt: "desc",
            },
          ],
          skip: (page - 1) * limit,
          take: limit,
          include: loanApplicationListInclude,
        }),

        prisma.loanApplication.count({
          where,
        }),

        prisma.loanApplication.groupBy({
          by: ["status"],
          _count: {
            _all: true,
          },
        }),
      ]);

    const summaryByStatus = Object.fromEntries(
      summary.map((item) => [
        item.status,
        item._count._all,
      ]),
    ) as Partial<
      Record<LoanApplicationStatus, number>
    >;

    return jsonResponse({
      success: true,
      loans: applications.map(
        serializeLoanApplication,
      ),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(
          1,
          Math.ceil(total / limit),
        ),
      },
      summary: {
        total: summary.reduce(
          (sum, item) =>
            sum + item._count._all,
          0,
        ),
        submitted:
          summaryByStatus[
            LoanApplicationStatus.SUBMITTED
          ] ?? 0,
        underReview:
          summaryByStatus[
            LoanApplicationStatus.UNDER_REVIEW
          ] ?? 0,
        informationRequired:
          summaryByStatus[
            LoanApplicationStatus.MORE_INFORMATION_REQUIRED
          ] ?? 0,
        approved:
          summaryByStatus[
            LoanApplicationStatus.APPROVED
          ] ?? 0,
        rejected:
          summaryByStatus[
            LoanApplicationStatus.REJECTED
          ] ?? 0,
      },
    });
  } catch (error) {
    console.error(
      "[ADMIN_LOANS_LIST_ERROR]",
      error,
    );

    return jsonResponse(
      {
        success: false,
        code: "SERVICE_UNAVAILABLE",
        message:
          "Loan applications could not be loaded.",
      },
      503,
    );
  }
}
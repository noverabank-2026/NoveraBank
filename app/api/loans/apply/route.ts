import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  formatLoanType,
} from "@/lib/loans/formatters";
import {
  notifyLoanApplicationCreated,
} from "@/lib/loans/notifications";
import {
  createLoanApplication,
} from "@/lib/loans/service";
import {
  loanApplicationSchema,
} from "@/lib/loans/validation";
import {
  sendLoanApplicationEmails,
} from "@/lib/mail/loan-application";
import { prisma } from "@/lib/prisma";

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

    const application =
      await createLoanApplication({
        userId: user.id,
        input: parsed.data,
      });

    const customer =
      await prisma.user.findUnique({
        where: {
          id: user.id,
        },
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      });

    const backgroundTasks: Promise<unknown>[] = [
      notifyLoanApplicationCreated({
        userId: user.id,
        applicationId: application.id,
        publicId: application.publicId,
      }),
    ];

    if (customer) {
      backgroundTasks.push(
        sendLoanApplicationEmails({
          customerEmail: customer.email,
          customerName:
            `${customer.firstName} ${customer.lastName}`.trim(),
          applicationPublicId:
            application.publicId,
          loanTypeLabel:
            formatLoanType(
              application.type,
            ),
          requestedAmount:
            application.requestedAmount,
          currency:
            application.currency,
          requestedTermMonths:
            application.requestedTermMonths,
          submittedAt:
            application.submittedAt
              ? new Date(
                  application.submittedAt,
                )
              : new Date(),
        }),
      );
    }

    const taskResults =
      await Promise.allSettled(
        backgroundTasks,
      );

    for (const result of taskResults) {
      if (result.status === "rejected") {
        console.error(
          "[LOAN_APPLICATION_BACKGROUND_TASK_ERROR]",
          result.reason,
        );
      }
    }

    return createKycJsonResponse(
      {
        success: true,
        message:
          "Your loan application was submitted successfully.",
        application,
      },
      201,
    );
  } catch (error: unknown) {
    console.error(
      "[LOAN_APPLICATION_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

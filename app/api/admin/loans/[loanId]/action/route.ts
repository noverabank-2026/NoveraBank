import { randomUUID } from "node:crypto";

import {
  Prisma,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";

import { requireAdmin } from "@/lib/admin/require-admin";
import {
  executeAdminLoanAction,
} from "@/lib/loans/admin-actions";
import {
  parseAdminLoanAction,
} from "@/lib/loans/admin-validation";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    loanId: string;
  }>;
};

type ApiErrorBody = {
  success: false;
  code: string;
  message: string;
  details?: unknown;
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

function errorResponse(
  code: string,
  message: string,
  status: number,
  details?: unknown,
): NextResponse<ApiErrorBody> {
  return jsonResponse(
    {
      success: false,
      code,
      message,
      ...(details === undefined
        ? {}
        : {
            details,
          }),
    },
    status,
  );
}

function getSafeErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (
    process.env.NODE_ENV === "development" &&
    error instanceof Error
  ) {
    return error.message;
  }

  return fallback;
}


function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
): Promise<Response> {
  try {
    const adminSession = await requireAdmin({
      permissions: ["ADMIN_DASHBOARD_VIEW"],
      requireAllPermissions: true,
      loginRedirect: "/admin/login",
      forbiddenRedirect:
        "/admin/login?error=access-denied",
    });

    const { loanId } = await context.params;
    const normalizedLoanId = loanId?.trim();

    if (!normalizedLoanId) {
      return errorResponse(
        "LOAN_ID_REQUIRED",
        "A valid loan application identifier is required.",
        400,
      );
    }

    let requestBody: unknown;

    try {
      requestBody = await request.json();
    } catch {
      return errorResponse(
        "INVALID_JSON",
        "The request contains invalid JSON.",
        400,
      );
    }

    /*
     * The client currently sends FUND without an idempotency key.
     * Generate one securely on the server when it is missing.
     */
    const normalizedRequestBody =
      typeof requestBody === "object" &&
      requestBody !== null &&
      !Array.isArray(requestBody) &&
      "action" in requestBody &&
      requestBody.action === "FUND"
        ? {
            ...requestBody,
            idempotencyKey:
              "idempotencyKey" in requestBody &&
              typeof requestBody.idempotencyKey === "string" &&
              requestBody.idempotencyKey.trim().length >= 16
                ? requestBody.idempotencyKey.trim()
                : randomUUID(),
          }
        : requestBody;

    let action;

    try {
      action = parseAdminLoanAction(
        normalizedRequestBody,
      );
    } catch (error) {
      if (error instanceof Error) {
        return errorResponse(
          "VALIDATION_ERROR",
          error.message,
          422,
        );
      }

      return errorResponse(
        "VALIDATION_ERROR",
        "Review the loan action information.",
        422,
      );
    }

    const application =
      await prisma.loanApplication.findFirst({
        where: isUuid(normalizedLoanId)
          ? {
              OR: [
                {
                  id: normalizedLoanId,
                },
                {
                  publicId: normalizedLoanId,
                },
              ],
            }
          : {
              id: normalizedLoanId,
            },
        select: {
          id: true,
          publicId: true,
        },
      });

    if (!application) {
      return errorResponse(
        "LOAN_NOT_FOUND",
        "The loan application was not found.",
        404,
      );
    }

    const result =
      await executeAdminLoanAction({
        applicationId: application.id,
        actor: {
          id: adminSession.user.id,
          firstName:
            adminSession.user.firstName,
          lastName:
            adminSession.user.lastName,
          email:
            adminSession.user.email,
        },
        input: action,
      });

    return jsonResponse(
      {
        success: true,
        message: result.message,
        loan: {
          applicationId:
            result.applicationId,
          publicId: result.publicId,
          status:
            result.applicationStatus,
          loanId: result.loanId,
          loanNumber:
            result.loanNumber,
          loanStatus:
            result.loanStatus,
          transactionId:
            result.transactionId,
          transactionReference:
            result.transactionReference,
        },
      },
      action.action === "FUND"
        ? 201
        : 200,
    );
  } catch (error) {
    console.error(
      "[ADMIN_LOAN_ACTION_ERROR]",
      error,
    );

    if (
      error instanceof
      Prisma.PrismaClientKnownRequestError
    ) {
      if (error.code === "P2002") {
        return errorResponse(
          "DUPLICATE_OPERATION",
          "This loan operation has already been completed.",
          409,
          process.env.NODE_ENV === "development"
            ? {
                prismaCode: error.code,
                meta: error.meta ?? null,
              }
            : undefined,
        );
      }

      if (error.code === "P2003") {
        return errorResponse(
          "RELATED_RECORD_NOT_FOUND",
          getSafeErrorMessage(
            error,
            "A related account or administrative record could not be found.",
          ),
          409,
          process.env.NODE_ENV === "development"
            ? {
                prismaCode: error.code,
                meta: error.meta ?? null,
              }
            : undefined,
        );
      }

      if (error.code === "P2025") {
        return errorResponse(
          "LOAN_NOT_FOUND",
          "The loan application or one of its related records was not found.",
          404,
          process.env.NODE_ENV === "development"
            ? {
                prismaCode: error.code,
                meta: error.meta ?? null,
              }
            : undefined,
        );
      }

      return errorResponse(
        "DATABASE_OPERATION_FAILED",
        getSafeErrorMessage(
          error,
          "The loan action could not be completed.",
        ),
        500,
        process.env.NODE_ENV === "development"
          ? {
              prismaCode: error.code,
              meta: error.meta ?? null,
            }
          : undefined,
      );
    }

    if (
      error instanceof
      Prisma.PrismaClientValidationError
    ) {
      return errorResponse(
        "PRISMA_VALIDATION_ERROR",
        getSafeErrorMessage(
          error,
          "The loan action contains invalid data.",
        ),
        422,
      );
    }

    if (error instanceof Error) {
      const message = error.message;

      if (
        message.includes(
          "was not found",
        )
      ) {
        return errorResponse(
          "LOAN_NOT_FOUND",
          message,
          404,
        );
      }

      if (
        message.includes(
          "can no longer be modified",
        ) ||
        message.includes(
          "already been funded",
        ) ||
        message.includes(
          "Only an approved loan",
        ) ||
        message.includes(
          "approved loan terms are incomplete",
        ) ||
        message.includes(
          "No active customer account",
        )
      ) {
        return errorResponse(
          "LOAN_ACTION_CONFLICT",
          message,
          409,
        );
      }

      if (
        message.includes(
          "currency does not match",
        ) ||
        message.includes(
          "must be greater than zero",
        )
      ) {
        return errorResponse(
          "LOAN_ACTION_VALIDATION_ERROR",
          message,
          422,
        );
      }

      return errorResponse(
        "LOAN_ACTION_FAILED",
        getSafeErrorMessage(
          error,
          "The loan action could not be completed.",
        ),
        500,
      );
    }

    return errorResponse(
      "SERVICE_UNAVAILABLE",
      "The loan action could not be completed.",
      500,
    );
  }
}
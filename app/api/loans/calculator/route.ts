import {
  LoanType,
} from "@prisma/client";
import { z } from "zod";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  createIndicativeLoanQuote,
} from "@/lib/loans/quote";
import {
  LOAN_SUPPORTED_CURRENCIES,
} from "@/lib/loans/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const calculatorSchema = z
  .object({
    type: z.nativeEnum(LoanType),
    amount: z.coerce
      .number()
      .finite()
      .positive(),
    termMonths: z.coerce
      .number()
      .int()
      .positive(),
    currency: z.enum(
      LOAN_SUPPORTED_CURRENCIES,
    ),
    monthlyIncome: z.coerce
      .number()
      .finite()
      .nonnegative()
      .optional(),
    monthlyExpenses: z.coerce
      .number()
      .finite()
      .nonnegative()
      .optional(),
    existingDebt: z.coerce
      .number()
      .finite()
      .nonnegative()
      .optional(),
  })
  .strict();

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    await requireKycUser();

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
      calculatorSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the loan calculator values.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const quote =
      createIndicativeLoanQuote(
        parsed.data,
      );

    return createKycJsonResponse({
      success: true,
      quote,
    });
  } catch (error: unknown) {
    console.error(
      "[LOAN_CALCULATOR_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

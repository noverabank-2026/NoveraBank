import { LoanType } from "@prisma/client";
import { z } from "zod";

import {
  LOAN_ALLOWED_TERMS_BY_TYPE,
  LOAN_AMOUNT_LIMITS,
  LOAN_EMPLOYMENT_STATUSES,
  LOAN_MAX_EMPLOYER_NAME_LENGTH,
  LOAN_MAX_PURPOSE_LENGTH,
  LOAN_SUPPORTED_CURRENCIES,
} from "@/lib/loans/constants";

export const loanTypeSchema = z.nativeEnum(LoanType);

export const loanApplicationSchema = z
  .object({
    type: loanTypeSchema,
    requestedAmount: z.coerce.number().finite().positive(),
    currency: z.enum(LOAN_SUPPORTED_CURRENCIES),
    requestedTermMonths: z.coerce.number().int().positive(),
    purpose: z.string().trim().max(LOAN_MAX_PURPOSE_LENGTH).optional().nullable(),
    employmentStatus: z.enum(LOAN_EMPLOYMENT_STATUSES).optional().nullable(),
    employerName: z
      .string()
      .trim()
      .max(LOAN_MAX_EMPLOYER_NAME_LENGTH)
      .optional()
      .nullable(),
    monthlyIncome: z.coerce.number().finite().nonnegative().optional().nullable(),
    monthlyExpenses: z.coerce.number().finite().nonnegative().optional().nullable(),
    existingDebt: z.coerce.number().finite().nonnegative().optional().nullable(),
    preferredRepaymentDay: z.coerce
      .number()
      .int()
      .min(1)
      .max(28)
      .optional()
      .nullable(),
    termsAccepted: z.literal(true),
  })
  .superRefine((value, context) => {
    const limits = LOAN_AMOUNT_LIMITS[value.type];

    if (
      value.requestedAmount < limits.minimum ||
      value.requestedAmount > limits.maximum
    ) {
      context.addIssue({
        code: "custom",
        path: ["requestedAmount"],
        message: `The requested amount must be between ${limits.minimum} and ${limits.maximum}.`,
      });
    }

    if (
      !LOAN_ALLOWED_TERMS_BY_TYPE[value.type].includes(
        value.requestedTermMonths,
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["requestedTermMonths"],
        message: "The selected loan term is not available for this loan type.",
      });
    }

    if (
      value.monthlyIncome != null &&
      value.monthlyExpenses != null &&
      value.monthlyExpenses > value.monthlyIncome
    ) {
      context.addIssue({
        code: "custom",
        path: ["monthlyExpenses"],
        message: "Monthly expenses cannot exceed monthly income.",
      });
    }
  });

export const loanListQuerySchema = z.object({
  status: z.string().trim().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export const loanIdSchema = z.object({
  loanId: z.string().trim().min(1),
});

export const loanApplicationIdSchema = z.object({
  applicationId: z.string().trim().min(1),
});

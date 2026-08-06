import { z } from "zod";

export const adminLoanActionSchema =
  z.discriminatedUnion("action", [
    z.object({
      action: z.literal("APPROVE"),
      approvedAmount: z
        .union([z.string(), z.number()])
        .transform((value) => String(value).trim())
        .refine(
          (value) =>
            /^\d+(\.\d{1,8})?$/.test(value) &&
            Number(value) > 0,
          "Enter a valid approved amount.",
        ),
      annualInterestRate: z
        .union([z.string(), z.number()])
        .transform((value) => String(value).trim())
        .refine(
          (value) =>
            /^\d+(\.\d{1,8})?$/.test(value) &&
            Number(value) >= 0 &&
            Number(value) <= 100,
          "Enter a valid annual interest rate.",
        ),
      termMonths: z.coerce
        .number()
        .int()
        .min(1)
        .max(360),
      reason: z
        .string()
        .trim()
        .max(2_000)
        .optional(),
    }),

    z.object({
      action: z.literal("REJECT"),
      reason: z
        .string()
        .trim()
        .min(3)
        .max(2_000),
      rejectionCode: z
        .string()
        .trim()
        .min(2)
        .max(80)
        .optional(),
    }),

    z.object({
      action: z.literal(
        "REQUEST_INFORMATION",
      ),
      message: z
        .string()
        .trim()
        .min(3)
        .max(4_000),
    }),

    z.object({
      action: z.literal("FUND"),
      accountId: z
        .string()
        .trim()
        .min(1)
        .optional(),
      idempotencyKey: z
        .string()
        .trim()
        .min(16)
        .max(160),
    }),
  ]);

export type AdminLoanActionValues = z.infer<
  typeof adminLoanActionSchema
>;

export function parseAdminLoanAction(
  input: unknown,
): AdminLoanActionValues {
  return adminLoanActionSchema.parse(input);
}

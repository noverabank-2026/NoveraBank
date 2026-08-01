import { z } from "zod";

import {
  WITHDRAW_MAXIMUM_AMOUNT,
  WITHDRAW_MINIMUM_AMOUNT,
  WITHDRAW_TERMS_VERSION,
} from "@/lib/withdraw/constants";

const currencySchema = z
  .string()
  .trim()
  .length(3, "Currency must contain exactly three letters.")
  .transform((value) => value.toUpperCase());

const amountSchema = z
  .union([z.string(), z.number()])
  .transform((value) => String(value).trim())
  .refine((value) => /^\d+(\.\d{1,2})?$/.test(value), {
    message: "Enter a valid amount with no more than two decimals.",
  })
  .refine((value) => Number(value) >= WITHDRAW_MINIMUM_AMOUNT, {
    message: `The minimum withdrawal is ${WITHDRAW_MINIMUM_AMOUNT}.`,
  })
  .refine((value) => Number(value) <= WITHDRAW_MAXIMUM_AMOUNT, {
    message: `The maximum withdrawal is ${WITHDRAW_MAXIMUM_AMOUNT}.`,
  })
  .transform((value) => Number(value).toFixed(2));

export const withdrawQuoteSchema = z
  .object({
    accountId: z.string().trim().min(1),
    methodId: z.string().trim().min(1),
    amount: amountSchema,
    currency: currencySchema,
    destinationDetails: z
      .record(z.string(), z.unknown())
      .optional()
      .nullable(),
  })
  .strict();

export const withdrawConfirmSchema = z
  .object({
    quoteToken: z.string().trim().min(20),
    idempotencyKey: z.string().trim().min(16).max(160),
    termsAccepted: z.literal(true, {
      error: "You must accept the withdrawal terms.",
    }),
    termsVersion: z.string().trim().default(WITHDRAW_TERMS_VERSION),
    destinationDetails: z
      .record(z.string(), z.unknown())
      .optional()
      .nullable(),
  })
  .strict();

export const withdrawHistoryQuerySchema = z.object({
  cursor: z.string().trim().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const withdrawMethodQuerySchema = z.object({
  accountId: z.string().trim().min(1),
  countryCode: z
    .string()
    .trim()
    .length(2)
    .transform((value) => value.toUpperCase())
    .optional(),
  currency: currencySchema.optional(),
});

export type WithdrawQuoteValues = z.infer<
  typeof withdrawQuoteSchema
>;

export type WithdrawConfirmValues = z.infer<
  typeof withdrawConfirmSchema
>;

export function parsePositiveMoney(value: string): number {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be a positive number.");
  }

  return amount;
}

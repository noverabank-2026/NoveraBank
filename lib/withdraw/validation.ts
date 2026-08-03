import {
  WithdrawalMethodType,
} from "@prisma/client";
import { z } from "zod";

const currencySchema = z
  .string()
  .trim()
  .length(3)
  .transform((value) => value.toUpperCase());

const positiveMoneySchema = z
  .union([z.string(), z.number()])
  .transform((value) => String(value).trim())
  .refine(
    (value) => {
      const amount = Number(value);

      return (
        Number.isFinite(amount) &&
        amount > 0 &&
        /^\d+(\.\d{1,2})?$/.test(value)
      );
    },
    "Enter a valid amount with no more than two decimal places.",
  );

export const withdrawMethodQuerySchema = z
  .object({
    accountId: z.string().trim().min(1),
    countryCode: z
      .string()
      .trim()
      .length(2)
      .transform((value) => value.toUpperCase())
      .optional(),
    currency: currencySchema.optional(),
  })
  .strict();

export const withdrawQuoteSchema = z
  .object({
    accountId: z.string().trim().min(1),
    methodId: z.string().trim().min(1),
    destinationId: z
      .string()
      .trim()
      .min(1)
      .optional()
      .nullable(),
    amount: positiveMoneySchema,
    currency: currencySchema,
    destinationDetails: z
      .record(z.string(), z.unknown())
      .optional()
      .nullable(),
  })
  .strict();

export const confirmWithdrawSchema = z
  .object({
    quoteToken: z.string().trim().min(16),
    idempotencyKey: z.string().trim().min(8).max(190),
    destinationId: z
      .string()
      .trim()
      .min(1)
      .optional()
      .nullable(),
    termsAccepted: z.literal(true),
    termsVersion: z.string().trim().max(40).optional(),
    destinationDetails: z
      .record(z.string(), z.unknown())
      .optional()
      .nullable(),
  })
  .strict();

export const withdrawalHistoryQuerySchema = z
  .object({
    cursor: z.string().trim().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const withdrawalMethodTypeSchema = z.nativeEnum(
  WithdrawalMethodType,
);

export type WithdrawQuotePayload = z.infer<
  typeof withdrawQuoteSchema
>;

export type ConfirmWithdrawPayload = z.infer<
  typeof confirmWithdrawSchema
>;

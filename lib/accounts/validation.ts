import { z } from "zod";

import {
  ACCOUNTS_DEFAULT_CURRENCY,
  ACCOUNTS_DEFAULT_PERIOD,
  ACCOUNTS_LIST_LIMIT,
  ACCOUNTS_RECENT_TRANSACTION_LIMIT,
} from "@/lib/accounts/constants";

export const accountsPeriodSchema = z.enum([
  "THIS_MONTH",
  "LAST_MONTH",
  "LAST_3_MONTHS",
  "THIS_YEAR",
]);

export const accountsCurrencySchema = z
  .string()
  .trim()
  .length(3, "Currency must contain exactly three letters.")
  .regex(/^[A-Za-z]{3}$/, "Currency must contain letters only.")
  .transform((value) => value.toUpperCase());

export const accountIdSchema = z
  .string()
  .trim()
  .min(1, "A valid account identifier is required.")
  .max(160, "The account identifier is invalid.");

export const accountsOverviewQuerySchema = z.object({
  period: accountsPeriodSchema.default(
    ACCOUNTS_DEFAULT_PERIOD,
  ),
  currency: accountsCurrencySchema.default(
    ACCOUNTS_DEFAULT_CURRENCY,
  ),
  transactionLimit: z.coerce
    .number()
    .int()
    .min(1)
    .max(50)
    .default(ACCOUNTS_RECENT_TRANSACTION_LIMIT),
  accountLimit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(ACCOUNTS_LIST_LIMIT),
});

export const accountsAnalyticsQuerySchema = z.object({
  period: accountsPeriodSchema.default(
    ACCOUNTS_DEFAULT_PERIOD,
  ),
  currency: accountsCurrencySchema.default(
    ACCOUNTS_DEFAULT_CURRENCY,
  ),
  accountId: accountIdSchema.optional(),
});

export const accountsTransactionsQuerySchema = z.object({
  accountId: accountIdSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type AccountsOverviewQuery = z.infer<
  typeof accountsOverviewQuerySchema
>;

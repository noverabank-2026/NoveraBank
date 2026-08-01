import { z } from "zod";

import {
  DASHBOARD_ACCOUNT_LIMIT,
  DASHBOARD_CARD_LIMIT,
  DASHBOARD_RECENT_TRANSACTION_LIMIT,
  DASHBOARD_SUPPORTED_CURRENCIES,
} from "@/lib/dashboard/constants";

export const dashboardUserIdSchema = z
  .string()
  .trim()
  .min(1, "A valid user identifier is required.");

export const dashboardCurrencySchema = z
  .string()
  .trim()
  .length(3)
  .transform((value) => value.toUpperCase())
  .refine(
    (value) =>
      DASHBOARD_SUPPORTED_CURRENCIES.includes(
        value as (typeof DASHBOARD_SUPPORTED_CURRENCIES)[number],
      ),
    {
      message: "The selected currency is not supported.",
    },
  );

export const dashboardQuerySchema = z.object({
  transactionLimit: z.coerce
    .number()
    .int()
    .min(1)
    .max(25)
    .default(DASHBOARD_RECENT_TRANSACTION_LIMIT),

  accountLimit: z.coerce
    .number()
    .int()
    .min(1)
    .max(20)
    .default(DASHBOARD_ACCOUNT_LIMIT),

  cardLimit: z.coerce
    .number()
    .int()
    .min(1)
    .max(10)
    .default(DASHBOARD_CARD_LIMIT),
});

export function parseDashboardLimits(input?: {
  transactionLimit?: number;
  accountLimit?: number;
  cardLimit?: number;
}) {
  return dashboardQuerySchema.parse({
    transactionLimit: input?.transactionLimit,
    accountLimit: input?.accountLimit,
    cardLimit: input?.cardLimit,
  });
}

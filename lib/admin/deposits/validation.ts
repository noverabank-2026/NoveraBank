import {
  TransactionStatus,
} from "@prisma/client";
import { z } from "zod";

import {
  ADMIN_DEPOSIT_ACTIONS,
  type AdminDepositActionInput,
  type AdminDepositListInput,
} from "./types";

const optionalTrimmedText = (
  maximum: number,
) =>
  z
    .string()
    .trim()
    .max(maximum)
    .optional()
    .transform((value) =>
      value && value.length > 0
        ? value
        : undefined,
    );

const requiredReason = z
  .string()
  .trim()
  .min(
    5,
    "The reason must contain at least 5 characters.",
  )
  .max(
    2_000,
    "The reason must not exceed 2,000 characters.",
  );

export const adminDepositIdSchema = z
  .string()
  .trim()
  .min(5)
  .max(191);

export const adminDepositListSchema =
  z.object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .default(1),

    pageSize: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(20),

    search: z
      .string()
      .trim()
      .max(160)
      .optional()
      .transform((value) =>
        value && value.length > 0
          ? value
          : undefined,
      ),

    status: z
      .nativeEnum(TransactionStatus)
      .optional(),

    method: z
      .enum([
        "BANK_TRANSFER",
        "CRYPTO_USDT_TRC20",
        "UNKNOWN",
      ])
      .optional(),
  });

export const adminDepositActionSchema =
  z.discriminatedUnion("action", [
    z.object({
      action: z.literal(
        ADMIN_DEPOSIT_ACTIONS[0],
      ),
      note: optionalTrimmedText(2_000),
    }),

    z.object({
      action: z.literal(
        ADMIN_DEPOSIT_ACTIONS[1],
      ),
      reason: requiredReason,
    }),

    z.object({
      action: z.literal(
        ADMIN_DEPOSIT_ACTIONS[2],
      ),
      reason: requiredReason,
    }),
  ]);

export function parseAdminDepositId(
  value: unknown,
): string {
  return adminDepositIdSchema.parse(
    value,
  );
}

export function parseAdminDepositListInput(
  value: unknown,
): AdminDepositListInput {
  return adminDepositListSchema.parse(
    value,
  );
}

export function parseAdminDepositActionInput(
  value: unknown,
): AdminDepositActionInput {
  return adminDepositActionSchema.parse(
    value,
  ) as AdminDepositActionInput;
}

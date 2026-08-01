import { z } from "zod";

export const cardIdSchema = z.string().trim().min(1).max(160);

export const cardSettingsSchema = z.object({
  contactlessEnabled: z.boolean(),
  onlinePaymentsEnabled: z.boolean(),
  cashWithdrawalsEnabled: z.boolean(),
  internationalEnabled: z.boolean(),
});

export const cardLockSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export const cardLimitsSchema = z.object({
  limits: z.array(
    z.object({
      limitType: z.string().trim().min(2).max(80),
      period: z.enum([
        "PER_TRANSACTION",
        "DAILY",
        "WEEKLY",
        "MONTHLY",
        "YEARLY",
      ]),
      amount: z
        .string()
        .trim()
        .regex(/^\d+(?:\.\d{1,8})?$/),
      currency: z.string().trim().length(3).transform((v) => v.toUpperCase()),
      isActive: z.boolean().default(true),
    }),
  ).min(1).max(30),
});

export const cardTransactionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const physicalCardOrderSchema = z.object({
  accountId: z.string().trim().min(1).max(160),
  deliveryAddressId: z.string().trim().min(1).max(160),
  cardholderName: z.string().trim().min(2).max(160),
  network: z.enum(["VISA", "MASTERCARD"]).default("VISA"),
});

export const cardActivationSchema = z.object({
  confirmation: z.literal(true),
});

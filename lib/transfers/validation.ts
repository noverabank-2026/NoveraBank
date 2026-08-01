import { z } from "zod";

export const transferIdSchema = z.string().trim().min(1).max(160);
export const recipientSearchSchema = z.object({
  q: z.string().trim().min(3).max(320),
});
export const resolveIbanSchema = z.object({
  iban: z.string().trim().min(15).max(42),
});
export const transferQuoteSchema = z.object({
  sourceAccountId: z.string().trim().min(1).max(160),
  recipientAccountId: z.string().trim().min(1).max(160),
  amount: z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a valid amount."),
  currency: z.string().trim().length(3).transform((v) => v.toUpperCase()),
});
export const transferConfirmationSchema = z.object({
  quoteToken: z.string().trim().min(20),
  idempotencyKey: z.string().trim().min(8).max(160),
  confirmationCode: z.string().trim().min(4).max(12).optional(),
});
export const transferHistorySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

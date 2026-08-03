import { z } from "zod";

import {
  DEPOSIT_CURRENCY,
  DEPOSIT_PROOF_ALLOWED_MIME_TYPES,
  DEPOSIT_PROOF_MAX_FILE_SIZE_BYTES,
} from "@/lib/deposits/constants";
import { DepositMethod } from "@/lib/deposits/enums";

export const createDepositSchema = z
  .object({
    accountId: z.string().trim().min(1),
    method: z.enum([
      DepositMethod.BANK_TRANSFER,
      DepositMethod.CRYPTO_USDT_TRC20,
    ]),
    amount: z.coerce.number().finite().positive().max(10_000_000),
    currency: z.literal(DEPOSIT_CURRENCY).default(DEPOSIT_CURRENCY),
  })
  .strict();

export type CreateDepositPayload = z.infer<typeof createDepositSchema>;

export const depositIdentifierSchema = z.string().trim().min(1).max(160);

export const depositProofSchema = z
  .object({
    storagePath: z.string().trim().min(1).max(512),
    fileName: z.string().trim().min(1).max(255),
    mimeType: z.enum(DEPOSIT_PROOF_ALLOWED_MIME_TYPES),
    fileSizeBytes: z.coerce
      .number()
      .int()
      .positive()
      .max(DEPOSIT_PROOF_MAX_FILE_SIZE_BYTES),
  })
  .strict();

export type DepositProofPayload = z.infer<typeof depositProofSchema>;

export const confirmDepositSchema = z
  .object({
    confirmed: z.literal(true),
  })
  .strict();

export function assertAmountWithinLimits({
  amount,
  minimumAmount,
  maximumAmount,
}: {
  amount: number;
  minimumAmount: number;
  maximumAmount: number;
}): void {
  if (amount < minimumAmount) {
    throw new Error(
      `The minimum deposit amount is ${minimumAmount.toFixed(2)} EUR.`,
    );
  }

  if (amount > maximumAmount) {
    throw new Error(
      `The maximum deposit amount is ${maximumAmount.toFixed(2)} EUR.`,
    );
  }
}

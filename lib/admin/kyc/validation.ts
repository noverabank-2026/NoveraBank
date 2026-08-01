import { KycStatus } from "@prisma/client";
import { z } from "zod";

export const adminKycCaseIdSchema = z
  .string()
  .trim()
  .min(1, "A valid KYC case identifier is required.")
  .max(160, "The KYC case identifier is invalid.");

export const adminKycListQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .max(160)
    .optional()
    .transform((value) => value || undefined),

  status: z
    .nativeEnum(KycStatus)
    .optional(),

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
});

export const approveKycSchema = z
  .object({
    reviewNote: z
      .string()
      .trim()
      .max(
        2000,
        "The review note must not exceed 2,000 characters.",
      )
      .optional()
      .nullable(),
  })
  .strict();

export const rejectKycSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .min(
        10,
        "A clear rejection reason of at least 10 characters is required.",
      )
      .max(
        2000,
        "The rejection reason must not exceed 2,000 characters.",
      ),

    rejectionCode: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(
        /^[A-Z0-9_]+$/,
        "The rejection code must contain only uppercase letters, numbers and underscores.",
      )
      .optional()
      .nullable(),

    internalNote: z
      .string()
      .trim()
      .max(
        2000,
        "The internal note must not exceed 2,000 characters.",
      )
      .optional()
      .nullable(),
  })
  .strict();

export const requestKycInformationSchema = z
  .object({
    message: z
      .string()
      .trim()
      .min(
        10,
        "A clear information request of at least 10 characters is required.",
      )
      .max(
        3000,
        "The information request must not exceed 3,000 characters.",
      ),
  })
  .strict();

export type AdminKycListQuery = z.infer<
  typeof adminKycListQuerySchema
>;

export type ApproveKycBody = z.infer<
  typeof approveKycSchema
>;

export type RejectKycBody = z.infer<
  typeof rejectKycSchema
>;

export type RequestKycInformationBody = z.infer<
  typeof requestKycInformationSchema
>;

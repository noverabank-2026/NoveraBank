import {
  CardRequestStatus,
  DeliveryStatus,
} from "@prisma/client";
import { z } from "zod";

import type {
  AdminCardRequestActionInput,
  AdminCardRequestListInput,
} from "./types";

const optionalTrimmedText = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum)
    .optional()
    .transform((value) =>
      value && value.length > 0 ? value : undefined,
    );

const requiredTrimmedText = (
  minimum: number,
  maximum: number,
) =>
  z.string().trim().min(minimum).max(maximum);

const optionalUrl = z
  .string()
  .trim()
  .url()
  .max(512)
  .optional()
  .or(z.literal(""))
  .transform((value) =>
    value && value.length > 0 ? value : undefined,
  );

const optionalIsoDateTime = z
  .string()
  .datetime({ offset: true })
  .optional()
  .or(z.literal(""))
  .transform((value) =>
    value && value.length > 0 ? value : undefined,
  );

export const adminCardRequestListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z
    .string()
    .trim()
    .max(160)
    .optional()
    .transform((value) =>
      value && value.length > 0 ? value : undefined,
    ),
  status: z.nativeEnum(CardRequestStatus).optional(),
  deliveryStatus: z.nativeEnum(DeliveryStatus).optional(),
});

export const adminCardRequestActionSchema = z.discriminatedUnion(
  "action",
  [
    z.object({
      action: z.literal("APPROVE"),
      note: optionalTrimmedText(2_000),
    }),
    z.object({
      action: z.literal("REJECT"),
      reason: requiredTrimmedText(5, 2_000),
    }),
    z.object({
      action: z.literal("REQUEST_INFORMATION"),
      message: requiredTrimmedText(5, 4_000),
    }),
    z.object({
      action: z.literal("START_PRODUCTION"),
      manufacturer: optionalTrimmedText(160),
      productionCenter: optionalTrimmedText(160),
      note: optionalTrimmedText(2_000),
    }),
    z.object({
      action: z.literal("COMPLETE_PRODUCTION"),
      qualityCheckStatus: z.enum([
        "PASSED",
        "FAILED",
        "REWORK_REQUIRED",
      ]),
      qualityCheckNotes: optionalTrimmedText(4_000),
    }),
    z.object({
      action: z.literal("MARK_SHIPPED"),
      trackingNumber: requiredTrimmedText(2, 160),
      carrier: requiredTrimmedText(2, 120),
      trackingUrl: optionalUrl,
      shippingLabel: optionalTrimmedText(512),
      estimatedDeliveryAt: optionalIsoDateTime,
    }),
    z.object({
      action: z.literal("MARK_IN_TRANSIT"),
      note: optionalTrimmedText(2_000),
    }),
    z.object({
      action: z.literal("MARK_DELIVERED"),
      receiverName: optionalTrimmedText(160),
      receiverSignature: optionalTrimmedText(512),
      proofOfDelivery: optionalTrimmedText(512),
    }),
    z.object({
      action: z.literal("MARK_DELIVERY_FAILED"),
      reason: requiredTrimmedText(5, 2_000),
    }),
    z.object({
      action: z.literal("MARK_RETURNED"),
      reason: requiredTrimmedText(5, 2_000),
    }),
    z.object({
      action: z.literal("CANCEL"),
      reason: requiredTrimmedText(5, 2_000),
    }),
  ],
);

export function parseAdminCardRequestListInput(
  value: unknown,
): AdminCardRequestListInput {
  return adminCardRequestListSchema.parse(value);
}

export function parseAdminCardRequestActionInput(
  value: unknown,
): AdminCardRequestActionInput {
  return adminCardRequestActionSchema.parse(
    value,
  ) as AdminCardRequestActionInput;
}

import { z } from "zod";

import {
  SUPPORT_ALLOWED_MIME_TYPES,
  SUPPORT_CATEGORIES,
  SUPPORT_MAX_ATTACHMENT_SIZE,
  SUPPORT_TICKET_PRIORITIES,
  SUPPORT_TICKET_STATUSES,
} from "@/lib/support/constants";

export const supportCategorySchema = z.enum(SUPPORT_CATEGORIES);

export const supportPrioritySchema = z.enum(
  SUPPORT_TICKET_PRIORITIES,
);

export const supportStatusSchema = z.enum(
  SUPPORT_TICKET_STATUSES,
);

export const createSupportTicketSchema = z
  .object({
    category: supportCategorySchema,
    subject: z
      .string()
      .trim()
      .min(3, "Subject must contain at least 3 characters.")
      .max(160, "Subject is too long."),
    description: z
      .string()
      .trim()
      .min(10, "Description must contain at least 10 characters.")
      .max(5_000, "Description is too long."),
    priority: supportPrioritySchema.default("NORMAL"),
  })
  .strict();

export const sendSupportMessageSchema = z
  .object({
    body: z
      .string()
      .trim()
      .min(1, "Message cannot be empty.")
      .max(5_000, "Message is too long."),
    attachmentIds: z.array(z.string().cuid()).max(5).optional(),
  })
  .strict();

export const startLiveChatSchema = z
  .object({
    initialMessage: z
      .string()
      .trim()
      .max(5_000)
      .optional(),
  })
  .strict();

export const updateSupportTicketSchema = z
  .object({
    status: supportStatusSchema.optional(),
    priority: supportPrioritySchema.optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.status !== undefined ||
      value.priority !== undefined,
    {
      message: "Provide at least one field to update.",
    },
  );

export const supportTicketListQuerySchema = z.object({
  cursor: z.string().cuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: supportStatusSchema.optional(),
});

export const supportSearchSchema = z.object({
  query: z.string().trim().min(1).max(120),
});

export const supportUploadMetadataSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.enum(SUPPORT_ALLOWED_MIME_TYPES),
  size: z.number().int().positive().max(SUPPORT_MAX_ATTACHMENT_SIZE),
});

export type CreateSupportTicketValues = z.infer<
  typeof createSupportTicketSchema
>;

export type SendSupportMessageValues = z.infer<
  typeof sendSupportMessageSchema
>;

export type StartLiveChatValues = z.infer<
  typeof startLiveChatSchema
>;

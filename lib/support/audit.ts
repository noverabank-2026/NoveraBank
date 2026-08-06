import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type SupportAuditClient =
  | typeof prisma
  | Prisma.TransactionClient;

export type SupportAuditAction =
  | "TICKET_CREATED"
  | "TICKET_UPDATED"
  | "TICKET_CLOSED"
  | "MESSAGE_SENT"
  | "CHAT_STARTED"
  | "CHAT_ENDED"
  | "ATTACHMENT_UPLOADED";

export type SupportAuditMetadata = Prisma.InputJsonObject;

export type CreateSupportAuditLogInput = {
  userId: string;
  ticketId?: string | null;
  chatSessionId?: string | null;
  action: SupportAuditAction;
  metadata?: SupportAuditMetadata;
  ipAddress?: string | null;
  userAgent?: string | null;
};

function normalizeNullableText(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim();

  return normalized.length > 0 ? normalized : null;
}

export async function createSupportAuditLog(
  {
    userId,
    ticketId,
    chatSessionId,
    action,
    metadata,
    ipAddress,
    userAgent,
  }: CreateSupportAuditLogInput,
  client: SupportAuditClient = prisma,
) {
  return client.supportAuditLog.create({
    data: {
      userId,
      ticketId: ticketId ?? null,
      chatSessionId: chatSessionId ?? null,
      action,
      metadata: metadata ?? {},
      ipAddress: normalizeNullableText(ipAddress),
      userAgent: normalizeNullableText(userAgent),
    },
  });
}

export async function createSupportAuditLogs(
  entries: CreateSupportAuditLogInput[],
  client: SupportAuditClient = prisma,
): Promise<number> {
  if (entries.length === 0) {
    return 0;
  }

  const result = await client.supportAuditLog.createMany({
    data: entries.map((entry) => ({
      userId: entry.userId,
      ticketId: entry.ticketId ?? null,
      chatSessionId: entry.chatSessionId ?? null,
      action: entry.action,
      metadata: entry.metadata ?? {},
      ipAddress: normalizeNullableText(entry.ipAddress),
      userAgent: normalizeNullableText(entry.userAgent),
    })),
  });

  return result.count;
}
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function createCardAuditLog(input: {
  actorId: string;
  action: string;
  entityId: string;
  requestId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  beforeData?: Record<string, unknown>;
  afterData?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId,
        actorType: "USER",
        action: input.action,
        entityType: "CARD",
        entityId: input.entityId,
        requestId: input.requestId ?? null,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        beforeData: input.beforeData as Prisma.InputJsonValue | undefined,
        afterData: input.afterData as Prisma.InputJsonValue | undefined,
        metadata: input.metadata as Prisma.InputJsonValue | undefined,
      },
    });
  } catch (error) {
    console.error("[CARD_AUDIT_LOG_ERROR]", error);
  }
}

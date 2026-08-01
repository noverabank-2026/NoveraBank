import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type CreateTransferAuditLogInput = {
  userId: string;
  action: string;
  entityId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
};

function prepareMetadata(
  metadata?: Record<string, unknown>,
): Prisma.InputJsonValue | undefined {
  if (
    !metadata ||
    Object.keys(metadata).length === 0
  ) {
    return undefined;
  }

  return metadata as Prisma.InputJsonValue;
}

export async function createTransferAuditLog(
  input: CreateTransferAuditLogInput,
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorType: "USER",

        actorId: input.userId,

        action: input.action,

        entityType: "TRANSFER",
        entityId: input.entityId,

        ipAddress:
          input.ipAddress ?? null,

        userAgent:
          input.userAgent ?? null,

        metadata: prepareMetadata(
          input.metadata,
        ),
      },
    });
  } catch (error) {
    console.error(
      "[TRANSFER_AUDIT_LOG_ERROR]",
      {
        actorId: input.userId,
        action: input.action,
        entityId: input.entityId,

        error:
          error instanceof Error
            ? {
                name: error.name,
                message: error.message,
                stack: error.stack,
              }
            : error,
      },
    );

    // Audit logging must never interrupt a completed transfer.
  }
}
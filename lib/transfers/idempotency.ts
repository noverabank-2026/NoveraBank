import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { TransferServiceError } from "@/lib/transfers/errors";

export function hashRequest(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export async function reserveIdempotency(input: {
  key: string;
  scope: string;
  requestHash: string;
}) {
  const existing = await prisma.idempotencyRecord.findUnique({
    where: { key: input.key },
  });

  if (existing) {
    if (existing.scope !== input.scope || existing.requestHash !== input.requestHash) {
      throw new TransferServiceError(
        "IDEMPOTENCY_CONFLICT",
        "This idempotency key was already used for another request.",
        409,
      );
    }

    return existing;
  }

  return prisma.idempotencyRecord.create({
    data: {
      key: input.key,
      scope: input.scope,
      requestHash: input.requestHash,
      lockedUntil: new Date(Date.now() + 60_000),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });
}

export async function completeIdempotency(
  key: string,
  status: number,
  body: unknown,
) {
  await prisma.idempotencyRecord.update({
    where: { key },
    data: {
      responseStatus: status,
      responseBody: body as object,
      lockedUntil: null,
    },
  });
}

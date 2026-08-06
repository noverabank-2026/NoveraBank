import {
  createHmac,
  randomInt,
  timingSafeEqual,
} from "node:crypto";

import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { TransferServiceError } from "@/lib/transfers/errors";

export const TRANSFER_CONFIRMATION_CODE_LENGTH = 6;
export const TRANSFER_CONFIRMATION_CODE_TTL_SECONDS = 10 * 60;
export const TRANSFER_CONFIRMATION_MAX_ATTEMPTS = 5;

type DatabaseClient = typeof prisma | Prisma.TransactionClient;

export type CreateTransferConfirmationCodeInput = {
  userId: string;
  quoteId: string;
  expiresInSeconds?: number;
};

export type CreatedTransferConfirmationCode = {
  code: string;
  quoteId: string;
  expiresAt: Date;
  expiresInSeconds: number;
};

export type VerifyTransferConfirmationCodeInput = {
  userId: string;
  quoteId: string;
  code: string;
  consume?: boolean;
};

export type VerifiedTransferConfirmationCode = {
  id: string;
  userId: string;
  quoteId: string;
  expiresAt: Date;
  consumedAt: Date | null;
};

type VerificationTransactionResult =
  | { status: "VERIFIED"; record: VerifiedTransferConfirmationCode }
  | {
      status:
        | "NOT_FOUND"
        | "ALREADY_USED"
        | "EXPIRED"
        | "TOO_MANY_ATTEMPTS"
        | "INVALID_CODE";
      attempts?: number;
    };

function getConfirmationSecret(): string {
  const secret =
    process.env.TRANSFER_CONFIRMATION_SECRET?.trim() ||
    process.env.TRANSFER_QUOTE_SECRET?.trim();

  if (!secret || secret.length < 32) {
    console.error(
      "[TRANSFER_CONFIRMATION_CONFIGURATION_ERROR] A confirmation secret of at least 32 characters is required.",
    );

    throw new TransferServiceError(
      "TRANSFER_CONFIRMATION_NOT_CONFIGURED",
      "The transfer confirmation service is temporarily unavailable.",
      503,
    );
  }

  return secret;
}

function normalizeUserId(value: string): string {
  const userId = value.trim();

  if (!userId) {
    throw new TransferServiceError(
      "AUTHENTICATION_REQUIRED",
      "Authentication is required to confirm this transfer.",
      401,
    );
  }

  return userId;
}

function normalizeQuoteId(value: string): string {
  const quoteId = value.trim();

  if (!quoteId) {
    throw new TransferServiceError(
      "INVALID_QUOTE",
      "The transfer quote is invalid.",
      422,
    );
  }

  return quoteId;
}

function normalizeConfirmationCode(value: string): string {
  const code = value.replace(/\s+/g, "");

  if (!/^\d{6}$/.test(code)) {
    throw new TransferServiceError(
      "INVALID_CONFIRMATION_CODE",
      "Enter the 6-digit verification code.",
      422,
    );
  }

  return code;
}

function validateExpirationSeconds(value?: number): number {
  const expiresInSeconds =
    value ?? TRANSFER_CONFIRMATION_CODE_TTL_SECONDS;

  if (
    !Number.isInteger(expiresInSeconds) ||
    expiresInSeconds < 60 ||
    expiresInSeconds > 3600
  ) {
    throw new TransferServiceError(
      "INVALID_CONFIRMATION_EXPIRATION",
      "The verification-code expiration period is invalid.",
      500,
    );
  }

  return expiresInSeconds;
}

function generateConfirmationCode(): string {
  return String(randomInt(100000, 1000000));
}

function hashConfirmationCode({
  userId,
  quoteId,
  code,
}: {
  userId: string;
  quoteId: string;
  code: string;
}): string {
  return createHmac("sha256", getConfirmationSecret())
    .update(`${userId}:${quoteId}:${code}`, "utf8")
    .digest("hex");
}

function safelyCompareHashes(
  expectedHash: string,
  receivedHash: string,
): boolean {
  const expected = Buffer.from(expectedHash, "hex");
  const received = Buffer.from(receivedHash, "hex");

  return (
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  );
}

export async function createTransferConfirmationCode(
  input: CreateTransferConfirmationCodeInput,
  client: DatabaseClient = prisma,
): Promise<CreatedTransferConfirmationCode> {
  const userId = normalizeUserId(input.userId);
  const quoteId = normalizeQuoteId(input.quoteId);
  const expiresInSeconds = validateExpirationSeconds(
    input.expiresInSeconds,
  );
  const code = generateConfirmationCode();
  const codeHash = hashConfirmationCode({ userId, quoteId, code });
  const expiresAt = new Date(
    Date.now() + expiresInSeconds * 1000,
  );

  await client.transferConfirmationCode.upsert({
    where: { quoteId },
    create: {
      userId,
      quoteId,
      codeHash,
      attempts: 0,
      expiresAt,
      consumedAt: null,
    },
    update: {
      userId,
      codeHash,
      attempts: 0,
      expiresAt,
      consumedAt: null,
    },
  });

  return { code, quoteId, expiresAt, expiresInSeconds };
}

export async function verifyTransferConfirmationCode(
  input: VerifyTransferConfirmationCodeInput,
): Promise<VerifiedTransferConfirmationCode> {
  const userId = normalizeUserId(input.userId);
  const quoteId = normalizeQuoteId(input.quoteId);
  const code = normalizeConfirmationCode(input.code);
  const consume = input.consume ?? true;
  const receivedHash = hashConfirmationCode({ userId, quoteId, code });

  const result = await prisma.$transaction(
    async (transaction): Promise<VerificationTransactionResult> => {
      const record =
        await transaction.transferConfirmationCode.findUnique({
          where: { quoteId },
          select: {
            id: true,
            userId: true,
            quoteId: true,
            codeHash: true,
            attempts: true,
            expiresAt: true,
            consumedAt: true,
          },
        });

      if (!record || record.userId !== userId) {
        return { status: "NOT_FOUND" };
      }

      if (record.consumedAt) {
        return { status: "ALREADY_USED" };
      }

      if (record.expiresAt.getTime() <= Date.now()) {
        return { status: "EXPIRED" };
      }

      if (record.attempts >= TRANSFER_CONFIRMATION_MAX_ATTEMPTS) {
        return {
          status: "TOO_MANY_ATTEMPTS",
          attempts: record.attempts,
        };
      }

      const valid = safelyCompareHashes(
        record.codeHash,
        receivedHash,
      );

      if (!valid) {
        const updated =
          await transaction.transferConfirmationCode.update({
            where: { id: record.id },
            data: { attempts: { increment: 1 } },
            select: { attempts: true },
          });

        return {
          status: "INVALID_CODE",
          attempts: updated.attempts,
        };
      }

      const verifiedRecord = consume
        ? await transaction.transferConfirmationCode.update({
            where: { id: record.id },
            data: { consumedAt: new Date() },
            select: {
              id: true,
              userId: true,
              quoteId: true,
              expiresAt: true,
              consumedAt: true,
            },
          })
        : {
            id: record.id,
            userId: record.userId,
            quoteId: record.quoteId,
            expiresAt: record.expiresAt,
            consumedAt: record.consumedAt,
          };

      return { status: "VERIFIED", record: verifiedRecord };
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
      maxWait: 10000,
      timeout: 15000,
    },
  );

  if (result.status === "VERIFIED") {
    return result.record;
  }

  if (result.status === "NOT_FOUND") {
    throw new TransferServiceError(
      "CONFIRMATION_CODE_NOT_FOUND",
      "Request a new verification code to confirm this transfer.",
      404,
    );
  }

  if (result.status === "ALREADY_USED") {
    throw new TransferServiceError(
      "CONFIRMATION_CODE_ALREADY_USED",
      "This verification code has already been used.",
      409,
    );
  }

  if (result.status === "EXPIRED") {
    throw new TransferServiceError(
      "CONFIRMATION_CODE_EXPIRED",
      "The verification code has expired. Request a new code.",
      409,
    );
  }

  if (result.status === "TOO_MANY_ATTEMPTS") {
    throw new TransferServiceError(
      "CONFIRMATION_CODE_LOCKED",
      "Too many incorrect attempts. Request a new verification code.",
      429,
    );
  }

  const attempts = result.attempts ?? 0;
  const remainingAttempts = Math.max(
    0,
    TRANSFER_CONFIRMATION_MAX_ATTEMPTS - attempts,
  );

  if (remainingAttempts === 0) {
    throw new TransferServiceError(
      "CONFIRMATION_CODE_LOCKED",
      "Too many incorrect attempts. Request a new verification code.",
      429,
    );
  }

  throw new TransferServiceError(
    "INVALID_CONFIRMATION_CODE",
    `The verification code is incorrect. ${remainingAttempts} attempt${
      remainingAttempts === 1 ? "" : "s"
    } remaining.`,
    422,
  );
}

export async function hasActiveTransferConfirmationCode(
  userIdValue: string,
  quoteIdValue: string,
): Promise<boolean> {
  const userId = normalizeUserId(userIdValue);
  const quoteId = normalizeQuoteId(quoteIdValue);

  const count = await prisma.transferConfirmationCode.count({
    where: {
      userId,
      quoteId,
      consumedAt: null,
      expiresAt: { gt: new Date() },
      attempts: { lt: TRANSFER_CONFIRMATION_MAX_ATTEMPTS },
    },
  });

  return count > 0;
}

export async function invalidateTransferConfirmationCode(
  userIdValue: string,
  quoteIdValue: string,
  client: DatabaseClient = prisma,
): Promise<void> {
  const userId = normalizeUserId(userIdValue);
  const quoteId = normalizeQuoteId(quoteIdValue);

  await client.transferConfirmationCode.updateMany({
    where: { userId, quoteId, consumedAt: null },
    data: { consumedAt: new Date() },
  });
}

export async function deleteExpiredTransferConfirmationCodes(
  olderThan = new Date(Date.now() - 24 * 60 * 60 * 1000),
): Promise<number> {
  const result = await prisma.transferConfirmationCode.deleteMany({
    where: {
      OR: [
        { expiresAt: { lt: olderThan } },
        { consumedAt: { lt: olderThan } },
      ],
    },
  });

  return result.count;
}
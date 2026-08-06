import { createHash, randomInt } from "node:crypto";

import { prisma } from "@/lib/prisma";
import { ProfileError } from "@/lib/profile/types";
import {
  recordPhoneVerifiedAudit,
} from "@/lib/profile/audit";

const CODE_LENGTH = 6;
const CODE_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;

function generateCode(): string {
  return randomInt(100000, 1000000).toString();
}

function hashCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

export async function createPhoneVerificationCode(userId: string, phone: string) {
  const code = generateCode();
  const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60_000);

  await prisma.phoneVerificationCode.deleteMany({
    where: {
      userId,
      verifiedAt: null,
    },
  });

  await prisma.phoneVerificationCode.create({
    data: {
      userId,
      phone,
      codeHash: hashCode(code),
      expiresAt,
    },
  });

  return {
    code,
    expiresAt,
  };
}

export async function verifyPhoneCode({
  userId,
  code,
  ipAddress,
  userAgent,
}: {
  userId: string;
  code: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const record = await prisma.phoneVerificationCode.findFirst({
    where: {
      userId,
      verifiedAt: null,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!record) {
    throw new ProfileError(
      "PHONE_VERIFICATION_NOT_FOUND",
      "No pending phone verification was found.",
      404,
    );
  }

  if (record.verifiedAt) {
    throw new ProfileError(
      "INVALID_VERIFICATION_CODE",
      "This verification code has already been used.",
    );
  }

  if (record.expiresAt.getTime() < Date.now()) {
    throw new ProfileError(
      "VERIFICATION_CODE_EXPIRED",
      "The verification code has expired.",
    );
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    throw new ProfileError(
      "VERIFICATION_ATTEMPTS_EXCEEDED",
      "Too many verification attempts.",
      429,
    );
  }

  const incomingHash = hashCode(code);

  if (incomingHash != record.codeHash) {
    await prisma.phoneVerificationCode.update({
      where: { id: record.id },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    throw new ProfileError(
      "INVALID_VERIFICATION_CODE",
      "The verification code is incorrect.",
    );
  }

  const verifiedAt = new Date();

  await prisma.$transaction(async (tx) => {
    await tx.phoneVerificationCode.update({
      where: {
        id: record.id,
      },
      data: {
        verifiedAt,
      },
    });

    await tx.user.update({
      where: {
        id: userId,
      },
      data: {
        phoneVerifiedAt: verifiedAt,
      },
    });
  });

  await recordPhoneVerifiedAudit({
    userId,
    phone: record.phone,
    ipAddress,
    userAgent,
  });

  return {
    success: true,
    phone: record.phone,
    verifiedAt,
  };
}

export async function hasVerifiedPhone(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      phoneVerifiedAt: true,
    },
  });

  return Boolean(user?.phoneVerifiedAt);
}

export async function revokePendingPhoneVerification(userId: string) {
  return prisma.phoneVerificationCode.deleteMany({
    where: {
      userId,
      verifiedAt: null,
    },
  });
}

export const PHONE_VERIFICATION_SETTINGS = {
  codeLength: CODE_LENGTH,
  ttlMinutes: CODE_TTL_MINUTES,
  maxAttempts: MAX_ATTEMPTS,
} as const;
import {
  createHash,
  randomInt,
} from "node:crypto";

import {
  WITHDRAW_DESTINATION_VERIFICATION_CODE_TTL_MINUTES,
} from "@/lib/withdraw/destinations/constants";

export function createDestinationVerificationCode(): string {
  return String(randomInt(100000, 1000000));
}

export function hashDestinationVerificationCode(
  code: string,
): string {
  return createHash("sha256").update(code).digest("hex");
}

export function createDestinationVerificationExpiry(): Date {
  return new Date(
    Date.now() +
      WITHDRAW_DESTINATION_VERIFICATION_CODE_TTL_MINUTES *
        60_000,
  );
}

export function verifyDestinationCode({
  code,
  codeHash,
  expiresAt,
}: {
  code: string;
  codeHash: string;
  expiresAt: Date;
}): boolean {
  if (expiresAt.getTime() <= Date.now()) {
    return false;
  }

  return (
    hashDestinationVerificationCode(code) === codeHash
  );
}

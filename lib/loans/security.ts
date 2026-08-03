import {
  createHash,
  randomBytes,
} from "node:crypto";

export function createLoanApplicationReference(): string {
  const date = new Date()
    .toISOString()
    .slice(0, 10)
    .replaceAll("-", "");

  const random = randomBytes(4)
    .toString("hex")
    .toUpperCase();

  return `NVR-LN-${date}-${random}`;
}

export function createLoanIdempotencyKey(): string {
  return randomBytes(24).toString("hex");
}

export function hashLoanRequest(
  value: unknown,
): string {
  return createHash("sha256")
    .update(JSON.stringify(value))
    .digest("hex");
}

export function sanitizeLoanMetadata(
  metadata: Record<string, unknown>,
): Record<string, unknown> {
  const {
    password,
    passwordHash,
    token,
    accessToken,
    refreshToken,
    ...safeMetadata
  } = metadata;

  void password;
  void passwordHash;
  void token;
  void accessToken;
  void refreshToken;

  return safeMetadata;
}

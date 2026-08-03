import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getEncryptionKey(): Buffer {
  const secret =
    process.env.WITHDRAW_DESTINATION_ENCRYPTION_KEY?.trim();

  if (!secret) {
    throw new Error(
      "WITHDRAW_DESTINATION_ENCRYPTION_KEY is not configured.",
    );
  }

  return createHash("sha256").update(secret).digest();
}

export function encryptDestinationValue(value: string): string {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, getEncryptionKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);

  return [
    "v1",
    iv.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function decryptDestinationValue(payload: string): string {
  const [version, iv, authTag, encrypted] = payload.split(".");

  if (version !== "v1" || !iv || !authTag || !encrypted) {
    throw new Error("Invalid encrypted destination payload.");
  }

  const decipher = createDecipheriv(
    ALGORITHM,
    getEncryptionKey(),
    Buffer.from(iv, "base64url"),
  );

  decipher.setAuthTag(Buffer.from(authTag, "base64url"));

  return Buffer.concat([
    decipher.update(Buffer.from(encrypted, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

export function hashDestinationValue(value: string): string {
  return createHash("sha256")
    .update(value.trim().toUpperCase())
    .digest("hex");
}

import {
  createHash,
  randomBytes,
} from "node:crypto";

const SENSITIVE_CARD_FIELDS = [
  "pan",
  "cardNumber",
  "cvv",
  "cvc",
  "pin",
  "pinBlock",
  "panToken",
  "securityCode",
] as const;

export function createCardToken(): string {
  return createHash("sha256")
    .update(randomBytes(32))
    .digest("hex");
}

export function redactSensitiveCardData<
  T extends Record<string, unknown>,
>(
  value: T,
): T {
  const copy: Record<string, unknown> = {
    ...value,
  };

  for (const key of SENSITIVE_CARD_FIELDS) {
    if (
      Object.prototype.hasOwnProperty.call(
        copy,
        key,
      )
    ) {
      copy[key] = "[REDACTED]";
    }
  }

  return copy as T;
}
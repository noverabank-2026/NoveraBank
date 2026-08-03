import {
  randomBytes,
} from "node:crypto";

import {
  DEPOSIT_REFERENCE_PREFIX,
} from "@/lib/deposits/constants";

export function createDepositReference(): string {
  const timestamp = Date.now()
    .toString(36)
    .toUpperCase();

  const entropy = randomBytes(5)
    .toString("hex")
    .toUpperCase();

  return `${DEPOSIT_REFERENCE_PREFIX}-${timestamp}-${entropy}`;
}

export function isDepositReference(
  value: string,
): boolean {
  const normalized =
    value.trim().toUpperCase();

  return new RegExp(
    `^${DEPOSIT_REFERENCE_PREFIX}-[A-Z0-9]+-[A-F0-9]{10}$`,
  ).test(normalized);
}

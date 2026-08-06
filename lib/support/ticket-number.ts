import { randomInt } from "node:crypto";

import { SUPPORT_TICKET_NUMBER_PREFIX } from "@/lib/support/constants";

export function createSupportTicketNumber(
  date = new Date(),
): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const randomPart = String(
    randomInt(100_000, 1_000_000),
  );

  return `${SUPPORT_TICKET_NUMBER_PREFIX}-${year}${month}${day}-${randomPart}`;
}

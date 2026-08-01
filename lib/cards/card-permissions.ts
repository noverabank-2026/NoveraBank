import type { CardRecord } from "@/lib/cards/card-queries";
import { CardServiceError } from "@/lib/cards/errors";

export function assertCardFound(
  card: CardRecord | null,
): asserts card is CardRecord {
  if (!card) {
    throw new CardServiceError("CARD_NOT_FOUND", "The card was not found.", 404);
  }
}

export function assertCardCanBeManaged(card: CardRecord): void {
  if (["BLOCKED", "CANCELLED", "REPLACED", "EXPIRED"].includes(card.status)) {
    throw new CardServiceError(
      "CARD_NOT_MANAGEABLE",
      "This card cannot be managed in its current state.",
      409,
    );
  }
}

export function assertCardCanBeActivated(card: CardRecord): void {
  if (!["REQUESTED", "PENDING_VERIFICATION"].includes(card.status)) {
    throw new CardServiceError(
      "CARD_NOT_ACTIVATABLE",
      "This card cannot be activated.",
      409,
    );
  }
}

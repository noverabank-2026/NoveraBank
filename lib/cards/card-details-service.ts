import { getUserCardById } from "@/lib/cards/card-queries";
import { assertCardFound } from "@/lib/cards/card-permissions";
import { serializeCard, serializeCardLimit } from "@/lib/cards/serializers";

export async function getCardDetails(userId: string, cardId: string) {
  const card = await getUserCardById(userId, cardId);
  assertCardFound(card);

  return {
    card: serializeCard(card),
    limits: card.limits.map(serializeCardLimit),
    physicalRequest: card.physicalRequest
      ? {
          id: card.physicalRequest.id,
          status: card.physicalRequest.status,
          deliveryStatus: card.physicalRequest.deliveryStatus,
          trackingNumber: card.physicalRequest.trackingNumber,
          carrier: card.physicalRequest.carrier,
        }
      : null,
  };
}

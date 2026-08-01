import { getUserCards } from "@/lib/cards/card-queries";
import { serializeCard } from "@/lib/cards/serializers";

export async function getCardsPageData(userId: string) {
  const cards = await getUserCards(userId);
  return {
    cards: cards.map(serializeCard),
    generatedAt: new Date().toISOString(),
  };
}

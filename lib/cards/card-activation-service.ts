import { prisma } from "@/lib/prisma";
import { getUserCardById } from "@/lib/cards/card-queries";
import {
  assertCardCanBeActivated,
  assertCardFound,
} from "@/lib/cards/card-permissions";
import { createCardNotification } from "@/lib/cards/card-notifications";

export async function activateCard(userId: string, cardId: string) {
  const card = await getUserCardById(userId, cardId);
  assertCardFound(card);
  assertCardCanBeActivated(card);

  const updated = await prisma.card.update({
    where: { id: card.id },
    data: {
      status: "ACTIVE",
      activatedAt: new Date(),
      frozenAt: null,
    },
  });

  await createCardNotification({
    userId,
    title: "Card activated",
    body: `Your card ending in ${card.last4} is now active.`,
    data: { cardId: card.id },
  });

  return updated;
}

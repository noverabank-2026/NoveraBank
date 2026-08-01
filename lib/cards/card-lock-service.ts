import { prisma } from "@/lib/prisma";
import { createCardAuditLog } from "@/lib/cards/card-audit";
import { getUserCardById } from "@/lib/cards/card-queries";
import {
  assertCardCanBeManaged,
  assertCardFound,
} from "@/lib/cards/card-permissions";
import { createCardNotification } from "@/lib/cards/card-notifications";

export async function lockCard(input: {
  userId: string;
  cardId: string;
  reason?: string;
}) {
  const card = await getUserCardById(input.userId, input.cardId);
  assertCardFound(card);
  assertCardCanBeManaged(card);

  const updated = await prisma.card.update({
    where: { id: card.id },
    data: { status: "FROZEN", frozenAt: new Date() },
  });

  await Promise.all([
    createCardAuditLog({
      actorId: input.userId,
      action: "CARD_LOCKED",
      entityId: card.id,
      beforeData: { status: card.status },
      afterData: { status: updated.status },
      metadata: { reason: input.reason ?? null },
    }),
    createCardNotification({
      userId: input.userId,
      title: "Card locked",
      body: `Your card ending in ${card.last4} was locked.`,
      data: { cardId: card.id },
    }),
  ]);

  return updated;
}

export async function unlockCard(input: { userId: string; cardId: string }) {
  const card = await getUserCardById(input.userId, input.cardId);
  assertCardFound(card);

  if (card.status !== "FROZEN") {
    return card;
  }

  const updated = await prisma.card.update({
    where: { id: card.id },
    data: { status: "ACTIVE", frozenAt: null },
  });

  await createCardNotification({
    userId: input.userId,
    title: "Card unlocked",
    body: `Your card ending in ${card.last4} was unlocked.`,
    data: { cardId: card.id },
  });

  return updated;
}

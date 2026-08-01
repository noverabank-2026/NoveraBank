import { prisma } from "@/lib/prisma";
import { getUserCardById } from "@/lib/cards/card-queries";
import {
  assertCardCanBeManaged,
  assertCardFound,
} from "@/lib/cards/card-permissions";
import type { CardSettingsValues } from "@/lib/cards/types";

export async function updateCardSettings(input: {
  userId: string;
  cardId: string;
  settings: CardSettingsValues;
}) {
  const card = await getUserCardById(input.userId, input.cardId);
  assertCardFound(card);
  assertCardCanBeManaged(card);

  return prisma.card.update({
    where: { id: card.id },
    data: input.settings,
    select: {
      id: true,
      contactlessEnabled: true,
      onlinePaymentsEnabled: true,
      cashWithdrawalsEnabled: true,
      internationalEnabled: true,
    },
  });
}

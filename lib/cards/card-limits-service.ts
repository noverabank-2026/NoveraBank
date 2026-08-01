import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getUserCardById } from "@/lib/cards/card-queries";
import { assertCardFound } from "@/lib/cards/card-permissions";
import type { CardLimitValue } from "@/lib/cards/types";

export async function replaceCardLimits(input: {
  userId: string;
  cardId: string;
  limits: CardLimitValue[];
}) {
  const card = await getUserCardById(input.userId, input.cardId);
  assertCardFound(card);

  return prisma.$transaction(async (tx) => {
    await tx.cardLimit.updateMany({
      where: { cardId: card.id },
      data: { isActive: false },
    });

    for (const limit of input.limits) {
      await tx.cardLimit.upsert({
        where: {
          cardId_limitType_period_currency: {
            cardId: card.id,
            limitType: limit.limitType,
            period: limit.period,
            currency: limit.currency,
          },
        },
        update: {
          amount: new Prisma.Decimal(limit.amount),
          isActive: limit.isActive,
        },
        create: {
          cardId: card.id,
          limitType: limit.limitType,
          period: limit.period,
          amount: new Prisma.Decimal(limit.amount),
          currency: limit.currency,
          isActive: limit.isActive,
        },
      });
    }

    return tx.cardLimit.findMany({
      where: { cardId: card.id, isActive: true },
      orderBy: { createdAt: "asc" },
    });
  });
}

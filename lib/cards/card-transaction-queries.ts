import { prisma } from "@/lib/prisma";

export function getUserCardTransactions(input: {
  userId: string;
  cardId?: string;
  skip: number;
  take: number;
}) {
  return prisma.cardTransaction.findMany({
    where: {
      card: {
        userId: input.userId,
        ...(input.cardId
          ? { OR: [{ id: input.cardId }, { publicId: input.cardId }] }
          : {}),
      },
    },
    skip: input.skip,
    take: input.take,
    orderBy: { createdAt: "desc" },
  });
}

export function countUserCardTransactions(userId: string, cardId?: string) {
  return prisma.cardTransaction.count({
    where: {
      card: {
        userId,
        ...(cardId
          ? { OR: [{ id: cardId }, { publicId: cardId }] }
          : {}),
      },
    },
  });
}

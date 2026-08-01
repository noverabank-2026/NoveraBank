import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const cardSelect = {
  id: true,
  publicId: true,
  userId: true,
  accountId: true,
  type: true,
  network: true,
  status: true,
  last4: true,
  cardholderName: true,
  expiryMonth: true,
  expiryYear: true,
  pinSet: true,
  contactlessEnabled: true,
  onlinePaymentsEnabled: true,
  cashWithdrawalsEnabled: true,
  internationalEnabled: true,
  frozenAt: true,
  activatedAt: true,
  expiresAt: true,
  createdAt: true,
  account: {
    select: {
      id: true,
      publicId: true,
      displayName: true,
      currency: true,
      availableBalance: true,
      currentBalance: true,
      status: true,
    },
  },
  limits: {
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  },
  physicalRequest: true,
} satisfies Prisma.CardSelect;

export type CardRecord = Prisma.CardGetPayload<{ select: typeof cardSelect }>;

export function getUserCards(userId: string) {
  return prisma.card.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: cardSelect,
  });
}

export function getUserCardById(userId: string, cardId: string) {
  return prisma.card.findFirst({
    where: {
      userId,
      OR: [{ id: cardId }, { publicId: cardId }],
    },
    select: cardSelect,
  });
}

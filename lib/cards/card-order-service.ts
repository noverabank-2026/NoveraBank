import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { CardServiceError } from "@/lib/cards/errors";
import { generateTestCardLast4 } from "@/lib/cards/card-number";
import { createCardToken } from "@/lib/cards/card-security";
import type { PhysicalCardOrderInput } from "@/lib/cards/types";

function createReference(): string {
  return `PCR-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function createPhysicalCardOrder(
  userId: string,
  input: PhysicalCardOrderInput,
) {
  const [account, address, duplicate] = await Promise.all([
    prisma.account.findFirst({
      where: { userId, OR: [{ id: input.accountId }, { publicId: input.accountId }], status: "ACTIVE" },
    }),
    prisma.address.findFirst({
      where: { userId, id: input.deliveryAddressId },
    }),
    prisma.physicalCardRequest.findFirst({
      where: {
        userId,
        card: { accountId: input.accountId },
        status: { in: ["PENDING", "APPROVED", "IN_PRODUCTION", "SHIPPED"] },
      },
    }),
  ]);

  if (!account) {
    throw new CardServiceError("ACCOUNT_NOT_ELIGIBLE", "Choose an active Novera account.", 422);
  }

  if (!address) {
    throw new CardServiceError("ADDRESS_NOT_FOUND", "The delivery address was not found.", 404);
  }

  if (duplicate) {
    throw new CardServiceError(
      "CARD_REQUEST_ALREADY_PENDING",
      "A physical card request is already in progress for this account.",
      409,
    );
  }

  const expiry = new Date();
  expiry.setFullYear(expiry.getFullYear() + 3);

  return prisma.$transaction(async (tx) => {
    const card = await tx.card.create({
      data: {
        userId,
        accountId: account.id,
        type: "PHYSICAL",
        network: input.network ?? "VISA",
        status: "REQUESTED",
        provider: "NOVERA_TEST",
        providerCardId: createReference(),
        last4: generateTestCardLast4(),
        cardholderName: input.cardholderName.toUpperCase(),
        expiryMonth: expiry.getMonth() + 1,
        expiryYear: expiry.getFullYear(),
        panToken: createCardToken(),
      },
    });

    return tx.physicalCardRequest.create({
      data: {
        userId,
        cardId: card.id,
        deliveryAddressId: address.id,
        providerReference: createReference(),
        status: "PENDING",
        deliveryStatus: "PENDING",
      },
      include: { card: true, deliveryAddress: true },
    });
  });
}

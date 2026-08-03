import type {
  WithdrawalMethodType,
} from "@prisma/client";

import {
  withdrawalDestinationSelect,
} from "@/lib/withdraw/destinations/types";
import { prisma } from "@/lib/prisma";

export async function getUserDestinations({
  userId,
  methodType,
}: {
  userId: string;
  methodType?: WithdrawalMethodType;
}) {
  return prisma.withdrawalDestination.findMany({
    where: {
      userId,
      deletedAt: null,
      isActive: true,
      ...(methodType ? { methodType } : {}),
    },
    orderBy: [
      { isDefault: "desc" },
      { createdAt: "desc" },
    ],
    select: withdrawalDestinationSelect,
  });
}

export async function getDestinationById({
  userId,
  destinationId,
}: {
  userId: string;
  destinationId: string;
}) {
  return prisma.withdrawalDestination.findFirst({
    where: {
      userId,
      deletedAt: null,
      OR: [
        { id: destinationId },
        { publicId: destinationId },
      ],
    },
    select: withdrawalDestinationSelect,
  });
}

export async function getDefaultDestination({
  userId,
  methodType,
}: {
  userId: string;
  methodType?: WithdrawalMethodType;
}) {
  return prisma.withdrawalDestination.findFirst({
    where: {
      userId,
      deletedAt: null,
      isActive: true,
      isDefault: true,
      ...(methodType ? { methodType } : {}),
    },
    select: withdrawalDestinationSelect,
  });
}

export async function countUserDestinations(
  userId: string,
): Promise<number> {
  return prisma.withdrawalDestination.count({
    where: {
      userId,
      deletedAt: null,
    },
  });
}

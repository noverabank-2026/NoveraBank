import { prisma } from "@/lib/prisma";

export function getTransferHistory(userId: string, skip: number, take: number) {
  return prisma.transfer.findMany({
    where: {
      OR: [
        { createdById: userId },
        { toAccount: { userId } },
      ],
    },
    skip,
    take,
    orderBy: { createdAt: "desc" },
    include: {
      fromAccount: {
        select: {
          userId: true,
          user: { select: { firstName: true, middleName: true, lastName: true } },
        },
      },
      toAccount: {
        select: {
          userId: true,
          user: { select: { firstName: true, middleName: true, lastName: true } },
        },
      },
      transaction: { select: { reference: true } },
    },
  });
}

export function getTransferByIdForUser(userId: string, transferId: string) {
  return prisma.transfer.findFirst({
    where: {
      OR: [{ id: transferId }, { transaction: { publicId: transferId } }],
      AND: [
        {
          OR: [{ createdById: userId }, { toAccount: { userId } }],
        },
      ],
    },
    include: {
      transaction: true,
      fromAccount: { include: { user: true } },
      toAccount: { include: { user: true } },
    },
  });
}

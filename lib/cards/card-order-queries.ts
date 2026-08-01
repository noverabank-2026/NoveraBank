import { prisma } from "@/lib/prisma";

export function getUserPhysicalCardRequests(userId: string) {
  return prisma.physicalCardRequest.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      card: true,
      deliveryAddress: true,
    },
  });
}

export function getUserPhysicalCardRequest(userId: string, requestId: string) {
  return prisma.physicalCardRequest.findFirst({
    where: { userId, id: requestId },
    include: {
      card: true,
      deliveryAddress: true,
    },
  });
}

export function getPendingPhysicalCardRequest(userId: string, accountId: string) {
  return prisma.physicalCardRequest.findFirst({
    where: {
      userId,
      card: { accountId },
      status: {
        in: ["PENDING", "APPROVED", "IN_PRODUCTION", "SHIPPED"],
      },
    },
  });
}

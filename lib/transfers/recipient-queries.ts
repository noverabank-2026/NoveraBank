import { prisma } from "@/lib/prisma";
import { TRANSFER_MAX_SEARCH_RESULTS } from "@/lib/transfers/constants";

export async function searchEligibleRecipients(userId: string, query: string) {
  const normalized = query.trim().toLowerCase();

  return prisma.user.findMany({
    where: {
      id: { not: userId },
      status: "ACTIVE",
      deletedAt: null,
      kycCase: { status: "VERIFIED" },
      accounts: {
        some: {
          status: "ACTIVE",
          frozenAt: null,
          closedAt: null,
        },
      },
      OR: [
        { normalizedEmail: { contains: normalized } },
        { phone: { contains: query.trim() } },
        { publicId: { equals: query.trim() } },
      ],
    },
    take: TRANSFER_MAX_SEARCH_RESULTS,
    select: {
      id: true,
      publicId: true,
      firstName: true,
      middleName: true,
      lastName: true,
      email: true,
      phone: true,
      accounts: {
        where: { status: "ACTIVE", frozenAt: null, closedAt: null },
        take: 1,
        orderBy: { createdAt: "asc" },
        select: { id: true, publicId: true, currency: true },
      },
    },
  });
}

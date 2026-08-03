import { prisma } from "@/lib/prisma";

export async function getUserNoveraWallet({
  userId,
  walletId,
}: {
  userId: string;
  walletId: string;
}) {
  return prisma.wallet.findFirst({
    where: {
      id: walletId,
      userId,
      status: "ACTIVE",
    },
    select: {
      id: true,
      publicId: true,
      currency: true,
      status: true,
    },
  });
}

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const transferAccountSelect = {
  id: true,
  publicId: true,
  userId: true,
  ledgerAccountId: true,
  accountNumber: true,
  iban: true,
  bic: true,
  status: true,
  currency: true,
  displayName: true,
  availableBalance: true,
  currentBalance: true,
  reservedBalance: true,
  frozenAt: true,
  closedAt: true,
  user: {
    select: {
      id: true,
      publicId: true,
      firstName: true,
      middleName: true,
      lastName: true,
      email: true,
      phone: true,
      status: true,
      kycCase: { select: { status: true } },
    },
  },
} satisfies Prisma.AccountSelect;

export type TransferAccountRecord = Prisma.AccountGetPayload<{
  select: typeof transferAccountSelect;
}>;

export function getEligibleSourceAccounts(userId: string) {
  return prisma.account.findMany({
    where: {
      userId,
      status: "ACTIVE",
      frozenAt: null,
      closedAt: null,
      user: { status: "ACTIVE", kycCase: { status: "VERIFIED" } },
    },
    orderBy: { createdAt: "asc" },
    select: transferAccountSelect,
  });
}

export function getOwnedSourceAccount(userId: string, accountId: string) {
  return prisma.account.findFirst({
    where: {
      userId,
      OR: [{ id: accountId }, { publicId: accountId }],
    },
    select: transferAccountSelect,
  });
}

export function getRecipientAccount(accountId: string) {
  return prisma.account.findFirst({
    where: {
      OR: [{ id: accountId }, { publicId: accountId }],
      status: "ACTIVE",
      frozenAt: null,
      closedAt: null,
      user: { status: "ACTIVE", kycCase: { status: "VERIFIED" } },
    },
    select: transferAccountSelect,
  });
}

export function getRecipientAccountByIban(normalizedIban: string) {
  return prisma.account.findFirst({
    where: {
      iban: { equals: normalizedIban, mode: "insensitive" },
      status: "ACTIVE",
      frozenAt: null,
      closedAt: null,
      user: { status: "ACTIVE", kycCase: { status: "VERIFIED" } },
    },
    select: transferAccountSelect,
  });
}

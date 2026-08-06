import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const transferAccountSelect = {
  id: true,
  publicId: true,
  userId: true,
  ledgerAccountId: true,
  accountNumber: true,
  iban: true,
  normalizedIban: true,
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
      kycCase: {
        select: {
          status: true,
        },
      },
    },
  },
} satisfies Prisma.AccountSelect;

export type TransferAccountRecord =
  Prisma.AccountGetPayload<{
    select: typeof transferAccountSelect;
  }>;

function normalizeIban(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function buildAccountIdentifierWhere(
  accountId: string,
): Prisma.AccountWhereInput {
  const normalizedAccountId = accountId.trim();

  if (isUuid(normalizedAccountId)) {
    return {
      OR: [
        {
          id: normalizedAccountId,
        },
        {
          publicId: normalizedAccountId,
        },
      ],
    };
  }

  return {
    id: normalizedAccountId,
  };
}

const eligibleAccountWhere = {
  status: "ACTIVE",
  frozenAt: null,
  closedAt: null,
  user: {
    is: {
      status: "ACTIVE",
      deletedAt: null,
      kycCase: {
        is: {
          status: "VERIFIED",
        },
      },
    },
  },
} satisfies Prisma.AccountWhereInput;

export function getEligibleSourceAccounts(
  userId: string,
) {
  return prisma.account.findMany({
    where: {
      userId,
      ...eligibleAccountWhere,
    },
    orderBy: {
      createdAt: "asc",
    },
    select: transferAccountSelect,
  });
}

export function getOwnedSourceAccount(
  userId: string,
  accountId: string,
) {
  return prisma.account.findFirst({
    where: {
      userId,
      ...buildAccountIdentifierWhere(
        accountId,
      ),
    },
    select: transferAccountSelect,
  });
}

export function getRecipientAccount(
  accountId: string,
) {
  return prisma.account.findFirst({
    where: {
      ...buildAccountIdentifierWhere(
        accountId,
      ),
      ...eligibleAccountWhere,
    },
    select: transferAccountSelect,
  });
}

export function getRecipientAccountByIban(
  iban: string,
) {
  const normalizedIban =
    normalizeIban(iban);

  return prisma.account.findFirst({
    where: {
      normalizedIban: {
        equals: normalizedIban,
      },
      ...eligibleAccountWhere,
    },
    select: transferAccountSelect,
  });
}
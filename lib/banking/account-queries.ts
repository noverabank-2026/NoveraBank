import {
  AccountOwnershipType,
  AccountStatus,
  AccountType,
  type Prisma,
  type PrismaClient,
} from "@prisma/client";

import {
  NOVERA_DEFAULT_CURRENCY,
  NOVERA_INTERNAL_BANK_CODE,
} from "@/lib/banking/constants";
import { normalizeIban } from "@/lib/banking/iban";

type BankingDatabaseClient =
  | PrismaClient
  | Prisma.TransactionClient;

export const noveraAccountSelect = {
  id: true,
  publicId: true,
  userId: true,
  ledgerAccountId: true,
  accountNumber: true,
  iban: true,
  normalizedIban: true,
  bankCode: true,
  bic: true,
  type: true,
  ownershipType: true,
  status: true,
  currency: true,
  displayName: true,
  availableBalance: true,
  currentBalance: true,
  reservedBalance: true,
  countryCode: true,
  openedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.AccountSelect;

export async function getPrimaryAccountByUserId(
  database: BankingDatabaseClient,
  userId: string,
  currency = NOVERA_DEFAULT_CURRENCY,
) {
  return database.account.findFirst({
    where: {
      userId,
      currency: currency.toUpperCase(),
      type: AccountType.CURRENT,
      ownershipType: AccountOwnershipType.INDIVIDUAL,
      status: {
        not: AccountStatus.CLOSED,
      },
    },
    orderBy: {
      createdAt: "asc",
    },
    select: noveraAccountSelect,
  });
}

export async function getAccountByIban(
  database: BankingDatabaseClient,
  iban: string,
) {
  const normalizedIban = normalizeIban(iban);

  return database.account.findFirst({
    where: {
      OR: [
        {
          normalizedIban,
        },
        {
          iban,
        },
        {
          iban: normalizedIban,
        },
      ],
    },
    select: noveraAccountSelect,
  });
}

export async function getAccountByAccountNumber(
  database: BankingDatabaseClient,
  accountNumber: string,
) {
  return database.account.findUnique({
    where: {
      accountNumber,
    },
    select: noveraAccountSelect,
  });
}

export async function getUserAccounts(
  database: BankingDatabaseClient,
  userId: string,
) {
  return database.account.findMany({
    where: {
      userId,
    },
    orderBy: [
      {
        status: "asc",
      },
      {
        createdAt: "asc",
      },
    ],
    select: noveraAccountSelect,
  });
}

export async function ibanExists(
  database: BankingDatabaseClient,
  iban: string,
): Promise<boolean> {
  const normalizedIban = normalizeIban(iban);

  const account = await database.account.findFirst({
    where: {
      OR: [
        {
          normalizedIban,
        },
        {
          iban: normalizedIban,
        },
        {
          iban,
        },
      ],
    },
    select: {
      id: true,
    },
  });

  return Boolean(account);
}

export async function isNoveraAccount(
  database: BankingDatabaseClient,
  accountId: string,
): Promise<boolean> {
  const account = await database.account.findFirst({
    where: {
      id: accountId,
      bankCode: NOVERA_INTERNAL_BANK_CODE,
    },
    select: {
      id: true,
    },
  });

  return Boolean(account);
}

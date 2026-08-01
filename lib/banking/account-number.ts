import { randomInt } from "node:crypto";

import type {
  Prisma,
  PrismaClient,
} from "@prisma/client";

import {
  ACCOUNT_NUMBER_GENERATION_MAX_ATTEMPTS,
  NOVERA_ACCOUNT_NUMBER_LENGTH,
} from "@/lib/banking/constants";

type BankingDatabaseClient =
  | PrismaClient
  | Prisma.TransactionClient;

const ACCOUNT_NUMBER_PATTERN = /^\d{10}$/;
const MINIMUM_ACCOUNT_NUMBER = 1_000_000_000;
const MAXIMUM_ACCOUNT_NUMBER_EXCLUSIVE = 10_000_000_000;

export function normalizeAccountNumber(value: string): string {
  return value.replace(/\D/g, "").padStart(
    NOVERA_ACCOUNT_NUMBER_LENGTH,
    "0",
  );
}

export function validateAccountNumber(value: string): boolean {
  return ACCOUNT_NUMBER_PATTERN.test(value);
}

export function generateAccountNumber(): string {
  const value = randomInt(
    MINIMUM_ACCOUNT_NUMBER,
    MAXIMUM_ACCOUNT_NUMBER_EXCLUSIVE,
  );

  return String(value).padStart(
    NOVERA_ACCOUNT_NUMBER_LENGTH,
    "0",
  );
}

export async function accountNumberExists(
  database: BankingDatabaseClient,
  accountNumber: string,
): Promise<boolean> {
  const account = await database.account.findUnique({
    where: {
      accountNumber,
    },
    select: {
      id: true,
    },
  });

  return Boolean(account);
}

export async function generateUniqueAccountNumber(
  database: BankingDatabaseClient,
  maximumAttempts = ACCOUNT_NUMBER_GENERATION_MAX_ATTEMPTS,
): Promise<string> {
  for (let attempt = 1; attempt <= maximumAttempts; attempt += 1) {
    const accountNumber = generateAccountNumber();

    if (!(await accountNumberExists(database, accountNumber))) {
      return accountNumber;
    }
  }

  throw new Error(
    "Unable to generate a unique Novera account number.",
  );
}

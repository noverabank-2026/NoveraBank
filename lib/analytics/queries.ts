// lib/analytics/queries.ts

import { prisma } from "@/lib/prisma";

export async function getPrimaryAccount(userId: string) {
  return prisma.account.findFirst({
    where: {
      userId,
      status: "ACTIVE",
    },
    select: {
      id: true,
      iban: true,
      displayName: true,
      currency: true,

      availableBalance: true,
      currentBalance: true,
      reservedBalance: true,

      createdAt: true,
    },
  });
}

export async function getUserAccounts(userId: string) {
  return prisma.account.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "asc",
    },
    select: {
      id: true,
      iban: true,
      displayName: true,
      currency: true,

      availableBalance: true,
      currentBalance: true,
      reservedBalance: true,

      status: true,

      createdAt: true,
    },
  });
}

export async function getRecentTransactions(
  userId: string,
  limit = 10,
) {
  return prisma.transaction.findMany({
    where: {
      initiatedById: userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
    select: {
      id: true,
      reference: true,

      type: true,
      status: true,
      direction: true,

      amount: true,
      feeAmount: true,
      currency: true,

      description: true,
      merchantName: true,

      createdAt: true,
      completedAt: true,
    },
  });
}

export async function getAllTransactions(userId: string) {
  return prisma.transaction.findMany({
    where: {
      initiatedById: userId,
    },
    select: {
      id: true,

      direction: true,
      status: true,

      amount: true,
      feeAmount: true,

      currency: true,

      createdAt: true,
    },
  });
}

export async function getUserCards(userId: string) {
  return prisma.card.findMany({
    where: {
      userId,
    },
    select: {
      id: true,

      last4: true,

      type: true,
      network: true,
      status: true,

      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getUserLoans(userId: string) {
  return prisma.loan.findMany({
    where: {
      userId,
    },
    select: {
      id: true,

      status: true,

      principalAmount: true,
      outstandingPrincipal: true,

      currency: true,

      nextPaymentDate: true,

      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getAnalyticsRawData(userId: string) {
  const [
    primaryAccount,
    accounts,
    transactions,
    recentTransactions,
    cards,
    loans,
  ] = await Promise.all([
    getPrimaryAccount(userId),
    getUserAccounts(userId),
    getAllTransactions(userId),
    getRecentTransactions(userId),
    getUserCards(userId),
    getUserLoans(userId),
  ]);

  return {
    primaryAccount,
    accounts,
    transactions,
    recentTransactions,
    cards,
    loans,
  };
}
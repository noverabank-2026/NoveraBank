import type {
  LoanApplicationStatus,
  LoanStatus,
} from "@prisma/client";

import {
  loanApplicationListSelect,
  loanListSelect,
} from "@/lib/loans/types";
import { prisma } from "@/lib/prisma";

export async function getUserLoanApplications({
  userId,
  status,
  limit = 20,
}: {
  userId: string;
  status?: LoanApplicationStatus;
  limit?: number;
}) {
  return prisma.loanApplication.findMany({
    where: {
      userId,
      ...(status ? { status } : {}),
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
    select: loanApplicationListSelect,
  });
}

export async function getUserLoans({
  userId,
  status,
  limit = 20,
}: {
  userId: string;
  status?: LoanStatus;
  limit?: number;
}) {
  return prisma.loan.findMany({
    where: {
      userId,
      ...(status ? { status } : {}),
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
    select: loanListSelect,
  });
}

export async function getUserLoanById({
  userId,
  loanId,
}: {
  userId: string;
  loanId: string;
}) {
  return prisma.loan.findFirst({
    where: {
      userId,
      OR: [
        { id: loanId },
        { publicId: loanId },
        { loanNumber: loanId },
      ],
    },
    select: loanListSelect,
  });
}

export async function getUserLoanApplicationById({
  userId,
  applicationId,
}: {
  userId: string;
  applicationId: string;
}) {
  return prisma.loanApplication.findFirst({
    where: {
      userId,
      OR: [
        { id: applicationId },
        { publicId: applicationId },
      ],
    },
    select: loanApplicationListSelect,
  });
}

export async function getPrimaryLoanAccountBalance(userId: string) {
  return prisma.account.findFirst({
    where: {
      userId,
      status: "ACTIVE",
    },
    orderBy: [
      { openedAt: "asc" },
      { createdAt: "asc" },
    ],
    select: {
      id: true,
      currency: true,
      availableBalance: true,
      currentBalance: true,
    },
  });
}

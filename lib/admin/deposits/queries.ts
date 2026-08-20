import {
  Prisma,
  TransactionStatus,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

import type {
  AdminDepositListInput,
} from "./types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const adminDepositInclude =
  Prisma.validator<Prisma.DepositInclude>()({
    user: {
      select: {
        id: true,
        publicId: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        countryCode: true,
      },
    },

    account: {
      select: {
        id: true,
        publicId: true,
        displayName: true,
        accountNumber: true,
        iban: true,
        currency: true,
        status: true,
        availableBalance: true,
        currentBalance: true,
      },
    },

    paymentMethod: {
      select: {
        id: true,
        publicId: true,
        code: true,
        displayName: true,
      },
    },

    provider: {
      select: {
        id: true,
        publicId: true,
        code: true,
        name: true,
      },
    },

    transaction: {
      select: {
        id: true,
        publicId: true,
        reference: true,
        status: true,
        completedAt: true,
      },
    },
  });

export type AdminDepositRecord =
  Prisma.DepositGetPayload<{
    include: typeof adminDepositInclude;
  }>;

function isUuid(
  value: string,
): boolean {
  return UUID_PATTERN.test(value);
}

function normalizeDepositIdentifier(
  value: string,
): string {
  return value.trim();
}

function buildDepositIdentifierWhere(
  depositId: string,
): Prisma.DepositWhereInput {
  const normalizedId =
    normalizeDepositIdentifier(
      depositId,
    );

  if (isUuid(normalizedId)) {
    return {
      OR: [
        {
          publicId: normalizedId,
        },
        {
          reference: normalizedId,
        },
      ],
    };
  }

  return {
    OR: [
      {
        id: normalizedId,
      },
      {
        reference: normalizedId,
      },
    ],
  };
}

function buildSearchWhere(
  search: string,
): Prisma.DepositWhereInput {
  const normalizedSearch =
    search.trim();

  return {
    OR: [
      {
        reference: {
          contains: normalizedSearch,
          mode: "insensitive",
        },
      },
      {
        providerReference: {
          contains: normalizedSearch,
          mode: "insensitive",
        },
      },
      {
        user: {
          is: {
            email: {
              contains: normalizedSearch,
              mode: "insensitive",
            },
          },
        },
      },
      {
        user: {
          is: {
            firstName: {
              contains: normalizedSearch,
              mode: "insensitive",
            },
          },
        },
      },
      {
        user: {
          is: {
            lastName: {
              contains: normalizedSearch,
              mode: "insensitive",
            },
          },
        },
      },
      {
        account: {
          is: {
            iban: {
              contains: normalizedSearch,
              mode: "insensitive",
            },
          },
        },
      },
      {
        account: {
          is: {
            accountNumber: {
              contains: normalizedSearch,
              mode: "insensitive",
            },
          },
        },
      },
    ],
  };
}

function buildMethodWhere(
  method:
    AdminDepositListInput["method"],
): Prisma.DepositWhereInput | undefined {
  if (!method) {
    return undefined;
  }

  if (method === "UNKNOWN") {
    return {
      NOT: {
        paymentMethod: {
          is: {
            code: {
              in: [
                "BANK_TRANSFER",
                "CRYPTO_USDT_TRC20",
              ],
            },
          },
        },
      },
    };
  }

  return {
    paymentMethod: {
      is: {
        code: method,
      },
    },
  };
}

export function buildAdminDepositWhere(
  input: AdminDepositListInput,
): Prisma.DepositWhereInput {
  const conditions:
    Prisma.DepositWhereInput[] = [];

  if (input.status) {
    conditions.push({
      status: input.status,
    });
  }

  if (input.search?.trim()) {
    conditions.push(
      buildSearchWhere(
        input.search,
      ),
    );
  }

  const methodWhere =
    buildMethodWhere(
      input.method,
    );

  if (methodWhere) {
    conditions.push(
      methodWhere,
    );
  }

  return conditions.length > 0
    ? {
        AND: conditions,
      }
    : {};
}

export async function findAdminDeposits(
  input: AdminDepositListInput,
): Promise<{
  items: AdminDepositRecord[];
  total: number;
}> {
  const where =
    buildAdminDepositWhere(
      input,
    );

  const skip =
    (input.page - 1) *
    input.pageSize;

  const [items, total] =
    await prisma.$transaction([
      prisma.deposit.findMany({
        where,
        include:
          adminDepositInclude,
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take:
          input.pageSize,
      }),

      prisma.deposit.count({
        where,
      }),
    ]);

  return {
    items,
    total,
  };
}

export async function findAdminDepositById(
  depositId: string,
): Promise<AdminDepositRecord | null> {
  const normalizedId =
    normalizeDepositIdentifier(
      depositId,
    );

  if (!normalizedId) {
    return null;
  }

  return prisma.deposit.findFirst({
    where:
      buildDepositIdentifierWhere(
        normalizedId,
      ),

    include:
      adminDepositInclude,
  });
}

export async function getAdminDepositSummary(): Promise<{
  total: number;
  awaitingReview: number;
  completed: number;
  failed: number;
  cancelled: number;
}> {
  const [
    total,
    awaitingReview,
    completed,
    failed,
    cancelled,
  ] = await prisma.$transaction([
    prisma.deposit.count(),

    prisma.deposit.count({
      where: {
        status: {
          in: [
            TransactionStatus.CREATED,
            TransactionStatus.PENDING,
            TransactionStatus.PROCESSING,
            TransactionStatus.AUTHORIZED,
          ],
        },
      },
    }),

    prisma.deposit.count({
      where: {
        status:
          TransactionStatus.COMPLETED,
      },
    }),

    prisma.deposit.count({
      where: {
        status:
          TransactionStatus.FAILED,
      },
    }),

    prisma.deposit.count({
      where: {
        status:
          TransactionStatus.CANCELLED,
      },
    }),
  ]);

  return {
    total,
    awaitingReview,
    completed,
    failed,
    cancelled,
  };
}
import type {
  Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

function normalizeIdentifier(
  value: string,
): string {
  return value.trim();
}

function isUuid(
  value: string,
): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function buildTransferIdentifierFilter(
  transferId: string,
): Prisma.TransferWhereInput {
  const normalizedTransferId =
    normalizeIdentifier(
      transferId,
    );

  /*
   * Transfer.id is a CUID/string and can receive any valid
   * internal transfer identifier.
   *
   * transaction.publicId is stored as UUID. It must only
   * receive a value that is actually a UUID, otherwise
   * PostgreSQL throws an invalid UUID error.
   */
  if (
    isUuid(
      normalizedTransferId,
    )
  ) {
    return {
      OR: [
        {
          id: normalizedTransferId,
        },
        {
          transaction: {
            is: {
              publicId:
                normalizedTransferId,
            },
          },
        },
      ],
    };
  }

  return {
    id: normalizedTransferId,
  };
}

export function getTransferHistory(
  userId: string,
  skip: number,
  take: number,
) {
  return prisma.transfer.findMany({
    where: {
      OR: [
        {
          createdById:
            userId,
        },
        {
          toAccount: {
            is: {
              userId,
            },
          },
        },
      ],
    },

    skip:
      Math.max(
        0,
        skip,
      ),

    take:
      Math.min(
        Math.max(
          1,
          take,
        ),
        100,
      ),

    orderBy: {
      createdAt: "desc",
    },

    include: {
      fromAccount: {
        select: {
          userId: true,

          user: {
            select: {
              firstName: true,
              middleName: true,
              lastName: true,
            },
          },
        },
      },

      toAccount: {
        select: {
          userId: true,

          user: {
            select: {
              firstName: true,
              middleName: true,
              lastName: true,
            },
          },
        },
      },

      transaction: {
        select: {
          id: true,
          publicId: true,
          reference: true,
        },
      },
    },
  });
}

export function getTransferByIdForUser(
  userId: string,
  transferId: string,
) {
  const identifierFilter =
    buildTransferIdentifierFilter(
      transferId,
    );

  return prisma.transfer.findFirst({
    where: {
      AND: [
        identifierFilter,

        {
          OR: [
            {
              createdById:
                userId,
            },

            {
              toAccount: {
                is: {
                  userId,
                },
              },
            },
          ],
        },
      ],
    },

    include: {
      transaction: true,

      fromAccount: {
        include: {
          user: true,
        },
      },

      toAccount: {
        include: {
          user: true,
        },
      },
    },
  });
}
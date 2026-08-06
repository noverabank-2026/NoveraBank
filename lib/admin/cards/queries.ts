import type {
  CardRequestStatus,
  DeliveryStatus,
  Prisma,
  PrismaClient,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

import type {
  AdminCardRequestListInput,
  AdminCardRequestSummary,
} from "./types";

export const adminCardRequestInclude = {
  user: {
    select: {
      id: true,
      publicId: true,
      firstName: true,
      middleName: true,
      lastName: true,
      email: true,
      phone: true,
      countryCode: true,
      status: true,
      emailVerifiedAt: true,
      profile: {
        select: {
          residenceCountryCode: true,
          riskLevel: true,
        },
      },
    },
  },
  deliveryAddress: {
    select: {
      id: true,
      label: true,
      line1: true,
      line2: true,
      city: true,
      stateRegion: true,
      postalCode: true,
      countryCode: true,
      isPrimary: true,
      isVerified: true,
      verifiedAt: true,
    },
  },
  card: {
    select: {
      id: true,
      publicId: true,
      type: true,
      network: true,
      status: true,
      last4: true,
      cardholderName: true,
      expiryMonth: true,
      expiryYear: true,
      createdAt: true,
    },
  },
} satisfies Prisma.PhysicalCardRequestInclude;

export type AdminCardRequestRecord =
  Prisma.PhysicalCardRequestGetPayload<{
    include: typeof adminCardRequestInclude;
  }>;

type DatabaseClient = Pick<
  PrismaClient,
  "physicalCardRequest"
>;

function buildCardRequestWhere(
  input: AdminCardRequestListInput,
): Prisma.PhysicalCardRequestWhereInput {
  const search = input.search?.trim();

  return {
    ...(input.status ? { status: input.status } : {}),
    ...(input.deliveryStatus
      ? { deliveryStatus: input.deliveryStatus }
      : {}),
    ...(search
      ? {
          OR: [
            {
              id: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              providerReference: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              trackingNumber: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              carrier: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              user: {
                is: {
                  email: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
            {
              user: {
                is: {
                  firstName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
            {
              user: {
                is: {
                  lastName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
            {
              deliveryAddress: {
                is: {
                  city: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
          ],
        }
      : {}),
  };
}

export async function findAdminCardRequests(
  input: AdminCardRequestListInput,
  database: DatabaseClient = prisma,
): Promise<{
  records: AdminCardRequestRecord[];
  totalItems: number;
}> {
  const where = buildCardRequestWhere(input);
  const skip = (input.page - 1) * input.pageSize;

  const [records, totalItems] = await Promise.all([
    database.physicalCardRequest.findMany({
      where,
      include: adminCardRequestInclude,
      orderBy: [{ requestedAt: "desc" }, { id: "desc" }],
      skip,
      take: input.pageSize,
    }),
    database.physicalCardRequest.count({ where }),
  ]);

  return { records, totalItems };
}

export async function findAdminCardRequestById(
  requestId: string,
  database: DatabaseClient = prisma,
): Promise<AdminCardRequestRecord | null> {
  return database.physicalCardRequest.findUnique({
    where: { id: requestId },
    include: adminCardRequestInclude,
  });
}

export async function getAdminCardRequestSummary(
  database: DatabaseClient = prisma,
): Promise<AdminCardRequestSummary> {
  const [total, statusGroups, deliveryGroups] =
    await Promise.all([
      database.physicalCardRequest.count(),
      database.physicalCardRequest.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      database.physicalCardRequest.groupBy({
        by: ["deliveryStatus"],
        _count: { _all: true },
      }),
    ]);

  const byStatus: Partial<
    Record<CardRequestStatus, number>
  > = {};

  for (const group of statusGroups) {
    byStatus[group.status] = group._count._all;
  }

  const byDeliveryStatus: Partial<
    Record<DeliveryStatus, number>
  > = {};

  for (const group of deliveryGroups) {
    byDeliveryStatus[group.deliveryStatus] =
      group._count._all;
  }

  return { total, byStatus, byDeliveryStatus };
}

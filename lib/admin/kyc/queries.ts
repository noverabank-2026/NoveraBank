import {
  KycDocumentType,
  KycStatus,
  type Prisma,
} from "@prisma/client";

import type {
  AdminKycListFilters,
} from "@/lib/admin/kyc/types";
import { prisma } from "@/lib/prisma";

export const adminKycListSelect = {
  id: true,
  status: true,
  level: true,
  riskLevel: true,
  submittedAt: true,
  reviewedAt: true,
  verifiedAt: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      publicId: true,
      firstName: true,
      lastName: true,
      email: true,
      countryCode: true,
      status: true,
    },
  },
  documents: {
    select: {
      type: true,
    },
  },
} satisfies Prisma.KycCaseSelect;

export const adminKycDetailsSelect = {
  id: true,
  provider: true,
  providerCaseId: true,
  status: true,
  level: true,
  riskLevel: true,
  submittedAt: true,
  reviewedAt: true,
  verifiedAt: true,
  expiresAt: true,
  rejectionCode: true,
  rejectionReason: true,
  reviewNotes: true,
  createdAt: true,
  updatedAt: true,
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
      profile: {
        select: {
          dateOfBirth: true,
          nationalityCode: true,
          residenceCountryCode: true,
          city: true,
          postalCode: true,
        },
      },
      addresses: {
        where: {
          isPrimary: true,
        },
        orderBy: {
          updatedAt: "desc",
        },
        take: 1,
        select: {
          line1: true,
          line2: true,
          city: true,
          stateRegion: true,
          postalCode: true,
          countryCode: true,
        },
      },
    },
  },
  documents: {
    orderBy: {
      createdAt: "asc",
    },
    select: {
      id: true,
      type: true,
      status: true,
      storagePath: true,
      fileName: true,
      mimeType: true,
      fileSizeBytes: true,
      issuingCountry: true,
      issuedAt: true,
      expiresAt: true,
      rejectionReason: true,
      createdAt: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.KycCaseSelect;

export type AdminKycListRecord =
  Prisma.KycCaseGetPayload<{
    select: typeof adminKycListSelect;
  }>;

export type AdminKycDetailsRecord =
  Prisma.KycCaseGetPayload<{
    select: typeof adminKycDetailsSelect;
  }>;

function buildAdminKycWhere(
  filters: AdminKycListFilters,
): Prisma.KycCaseWhereInput {
  const search = filters.search?.trim();

  return {
    ...(filters.status
      ? {
          status: filters.status,
        }
      : {
          status: {
            in: [
              KycStatus.PENDING_REVIEW,
              KycStatus.MANUAL_REVIEW,
              KycStatus.VERIFIED,
              KycStatus.REJECTED,
              KycStatus.EXPIRED,
            ],
          },
        }),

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
              providerCaseId: {
                contains: search,
                mode: "insensitive",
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
              user: {
                is: {
                  email: {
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

export async function getAdminKycCases(
  filters: AdminKycListFilters,
): Promise<{
  records: AdminKycListRecord[];
  totalItems: number;
}> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(
    100,
    Math.max(1, filters.pageSize ?? 20),
  );
  const where = buildAdminKycWhere(filters);

  const [records, totalItems] = await prisma.$transaction([
    prisma.kycCase.findMany({
      where,
      orderBy: [
        {
          submittedAt: "asc",
        },
        {
          createdAt: "asc",
        },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: adminKycListSelect,
    }),
    prisma.kycCase.count({
      where,
    }),
  ]);

  return {
    records,
    totalItems,
  };
}

export async function getAdminKycCaseById(
  caseId: string,
): Promise<AdminKycDetailsRecord | null> {
  return prisma.kycCase.findUnique({
    where: {
      id: caseId,
    },
    select: adminKycDetailsSelect,
  });
}

export async function getAdminKycQueueCount(): Promise<number> {
  return prisma.kycCase.count({
    where: {
      status: {
        in: [
          KycStatus.PENDING_REVIEW,
          KycStatus.MANUAL_REVIEW,
        ],
      },
    },
  });
}

export function getIdentityDocumentType(
  record: Pick<AdminKycListRecord, "documents">,
): KycDocumentType | null {
  return (
    record.documents.find(
      (document) =>
        document.type === KycDocumentType.PASSPORT ||
        document.type === KycDocumentType.NATIONAL_ID ||
        document.type === KycDocumentType.DRIVING_LICENSE ||
        document.type === KycDocumentType.RESIDENCE_PERMIT,
    )?.type ?? null
  );
}

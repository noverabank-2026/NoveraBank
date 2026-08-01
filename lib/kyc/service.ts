import {
  DocumentStatus,
  KycDocumentType,
  KycLevel,
  KycStatus,
  Prisma,
  RiskLevel,
  UserStatus,
} from "@prisma/client";

import {
  createPrivateKycSignedUrl,
  deletePrivateKycFile,
  IDENTITY_DOCUMENT_MIME_TYPES,
  MAX_IDENTITY_DOCUMENT_SIZE,
  MAX_SELFIE_SIZE,
  SELFIE_MIME_TYPES,
  uploadPrivateKycFile,
  validateKycFile,
} from "@/lib/kyc/storage";
import type {
  ClientKycDocumentStatus,
  ClientKycDocumentType,
  ClientKycStatus,
  KycDocumentUploadResult,
  KycPersonalInformationInput,
  KycReviewPayload,
  KycSelfieUploadResult,
  KycStatusPayload,
} from "@/lib/kyc/types";
import {
  parseDateOfBirth,
} from "@/lib/kyc/validation";
import { prisma } from "@/lib/prisma";

/* =========================================================
 * CONSTANTS
 * ======================================================= */

const IDENTITY_DOCUMENT_TYPES: readonly KycDocumentType[] = [
  KycDocumentType.PASSPORT,
  KycDocumentType.NATIONAL_ID,
  KycDocumentType.DRIVING_LICENSE,
  KycDocumentType.RESIDENCE_PERMIT,
];

const LOCKED_KYC_STATUSES: readonly KycStatus[] = [
  KycStatus.PENDING_REVIEW,
  KycStatus.MANUAL_REVIEW,
  KycStatus.VERIFIED,
];

/* =========================================================
 * INTERNAL HELPERS
 * ======================================================= */

function normalizeNullableText(
  value: string | null | undefined,
): string | null {
  const normalized = value?.trim() ?? "";

  return normalized || null;
}

function getStoredFileSize(
  value: number | null,
  fallback: number,
): number {
  return typeof value === "number"
    ? value
    : fallback;
}

function getStoredMimeType(
  value: string | null,
  fallback: string,
): string {
  return value?.trim() || fallback;
}

async function safelyDeleteStoredFiles(
  paths: Array<string | null | undefined>,
  context: string,
): Promise<void> {
  const validPaths = paths.filter(
    (path): path is string =>
      typeof path === "string" &&
      path.trim().length > 0,
  );

  if (validPaths.length === 0) {
    return;
  }

  const results = await Promise.allSettled(
    validPaths.map((path) =>
      deletePrivateKycFile(path),
    ),
  );

  const failed = results.filter(
    (result) =>
      result.status === "rejected",
  );

  if (failed.length > 0) {
    console.error(
      "[KYC_STORAGE_CLEANUP_PARTIAL_FAILURE]",
      {
        context,
        failedCount: failed.length,
        totalCount: validPaths.length,
      },
    );
  }
}

function logKycServiceError(
  operation: string,
  error: unknown,
  metadata?: Record<string, unknown>,
): void {
  console.error(
    `[KYC_SERVICE_${operation}_ERROR]`,
    {
      ...metadata,
      error:
        error instanceof Error
          ? {
              name: error.name,
              message: error.message,
              stack:
                process.env.NODE_ENV ===
                "development"
                  ? error.stack
                  : undefined,
            }
          : error,
    },
  );
}

/* =========================================================
 * KYC CASE
 * ======================================================= */

export async function getOrCreateKycCase(
  userId: string,
) {
  if (!userId.trim()) {
    throw new Error(
      "A valid user identifier is required.",
    );
  }

  return prisma.kycCase.upsert({
    where: {
      userId,
    },

    update: {},

    create: {
      userId,
      status: KycStatus.NOT_STARTED,
      level: KycLevel.BASIC,
      riskLevel: RiskLevel.LOW,
    },

    include: {
      documents: {
        orderBy: {
          createdAt: "desc",
        },
      },

      user: {
        include: {
          profile: true,

          addresses: {
            where: {
              isPrimary: true,
            },

            orderBy: {
              updatedAt: "desc",
            },

            take: 1,
          },
        },
      },
    },
  });
}

export function assertKycCaseEditable(
  status: KycStatus,
): void {
  if (
    LOCKED_KYC_STATUSES.includes(
      status,
    )
  ) {
    throw new Error(
      "This verification application can no longer be edited.",
    );
  }
}

/* =========================================================
 * STATUS MAPPERS
 * ======================================================= */

export function mapKycStatus(
  status: KycStatus,
): ClientKycStatus {
  switch (status) {
    case KycStatus.NOT_STARTED:
      return "NOT_STARTED";

    case KycStatus.IN_PROGRESS:
      return "IN_PROGRESS";

    case KycStatus.PENDING_REVIEW:
      return "SUBMITTED";

    case KycStatus.MANUAL_REVIEW:
      return "UNDER_REVIEW";

    case KycStatus.VERIFIED:
      return "APPROVED";

    case KycStatus.REJECTED:
      return "REJECTED";

    case KycStatus.EXPIRED:
      return "MORE_INFORMATION_REQUIRED";

    default:
      return "NOT_STARTED";
  }
}

export function mapDocumentStatus(
  status: DocumentStatus,
): ClientKycDocumentStatus {
  switch (status) {
    case DocumentStatus.APPROVED:
      return "APPROVED";

    case DocumentStatus.REJECTED:
    case DocumentStatus.EXPIRED:
      return "REJECTED";

    case DocumentStatus.PENDING:
    default:
      return "PENDING";
  }
}

export function toPrismaDocumentType(
  type: ClientKycDocumentType,
): KycDocumentType {
  switch (type) {
    case "PASSPORT":
      return KycDocumentType.PASSPORT;

    case "NATIONAL_ID":
      return KycDocumentType.NATIONAL_ID;

    case "DRIVER_LICENSE":
      return KycDocumentType.DRIVING_LICENSE;

    case "RESIDENCE_PERMIT":
      return KycDocumentType.RESIDENCE_PERMIT;

    default: {
      const exhaustiveCheck: never =
        type;

      throw new Error(
        `Unsupported identity document type: ${String(
          exhaustiveCheck,
        )}`,
      );
    }
  }
}

export function toClientDocumentType(
  type: KycDocumentType,
): ClientKycDocumentType {
  switch (type) {
    case KycDocumentType.PASSPORT:
      return "PASSPORT";

    case KycDocumentType.NATIONAL_ID:
      return "NATIONAL_ID";

    case KycDocumentType.DRIVING_LICENSE:
      return "DRIVER_LICENSE";

    case KycDocumentType.RESIDENCE_PERMIT:
      return "RESIDENCE_PERMIT";

    default:
      throw new Error(
        "Unsupported identity document type.",
      );
  }
}

/* =========================================================
 * PERSONAL INFORMATION
 * ======================================================= */

export async function savePersonalInformation(
  userId: string,
  input: KycPersonalInformationInput,
): Promise<void> {
  const kycCase =
    await getOrCreateKycCase(
      userId,
    );

  assertKycCaseEditable(
    kycCase.status,
  );

  const dateOfBirth =
    parseDateOfBirth(
      input.dateOfBirth,
    );

  try {
    await prisma.$transaction(
      async (transaction) => {
        await transaction.user.update({
          where: {
            id: userId,
          },

          data: {
            firstName:
              input.firstName.trim(),

            middleName:
              normalizeNullableText(
                input.middleName,
              ),

            lastName:
              input.lastName.trim(),

            phone:
              normalizeNullableText(
                input.phone,
              ),

            countryCode:
              input.residenceCountryCode
                .trim()
                .toUpperCase(),

            status:
              kycCase.user.status ===
              UserStatus.ACTIVE
                ? UserStatus.ACTIVE
                : UserStatus.PENDING_KYC,
          },
        });

        await transaction.customerProfile.upsert({
          where: {
            userId,
          },

          update: {
            dateOfBirth,

            nationalityCode:
              input.nationalityCode
                .trim()
                .toUpperCase(),

            residenceCountryCode:
              input.residenceCountryCode
                .trim()
                .toUpperCase(),

            city:
              input.city.trim(),

            postalCode:
              input.postalCode.trim(),
          },

          create: {
            userId,
            dateOfBirth,

            nationalityCode:
              input.nationalityCode
                .trim()
                .toUpperCase(),

            residenceCountryCode:
              input.residenceCountryCode
                .trim()
                .toUpperCase(),

            city:
              input.city.trim(),

            postalCode:
              input.postalCode.trim(),
          },
        });

        const primaryAddress =
          await transaction.address.findFirst({
            where: {
              userId,
              isPrimary: true,
            },

            select: {
              id: true,
            },
          });

        const addressData = {
          line1:
            input.addressLine1.trim(),

          line2:
            normalizeNullableText(
              input.addressLine2,
            ),

          city:
            input.city.trim(),

          stateRegion:
            normalizeNullableText(
              input.stateRegion,
            ),

          postalCode:
            input.postalCode.trim(),

          countryCode:
            input.countryCode
              .trim()
              .toUpperCase(),
        };

        if (primaryAddress) {
          await transaction.address.update({
            where: {
              id: primaryAddress.id,
            },

            data: addressData,
          });
        } else {
          await transaction.address.create({
            data: {
              userId,
              label:
                "Primary residence",
              ...addressData,
              isPrimary: true,
            },
          });
        }

        await transaction.kycCase.update({
          where: {
            id: kycCase.id,
          },

          data: {
            status:
              KycStatus.IN_PROGRESS,

            rejectionCode: null,
            rejectionReason: null,
          },
        });
      },
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel
            .ReadCommitted,
      },
    );
  } catch (error: unknown) {
    logKycServiceError(
      "SAVE_PERSONAL_INFORMATION",
      error,
      {
        userId,
        kycCaseId: kycCase.id,
      },
    );

    throw error;
  }
}

/* =========================================================
 * IDENTITY DOCUMENT
 * ======================================================= */

export async function uploadIdentityDocument({
  userId,
  type,
  file,
}: {
  userId: string;
  type: ClientKycDocumentType;
  file: File;
}): Promise<KycDocumentUploadResult> {
  const kycCase =
    await getOrCreateKycCase(
      userId,
    );

  assertKycCaseEditable(
    kycCase.status,
  );

  validateKycFile({
    file,

    maximumSize:
      MAX_IDENTITY_DOCUMENT_SIZE,

    acceptedMimeTypes:
      IDENTITY_DOCUMENT_MIME_TYPES,

    acceptedExtensions: [
      "jpg",
      "jpeg",
      "png",
      "webp",
      "pdf",
    ],
  });

  const prismaDocumentType =
    toPrismaDocumentType(type);

  let uploadedPath: string | null =
    null;

  try {
    const upload =
      await uploadPrivateKycFile({
        userId,
        category: "documents",
        file,
      });

    uploadedPath = upload.path;

    const previousDocuments =
      kycCase.documents.filter(
        (document) =>
          IDENTITY_DOCUMENT_TYPES.includes(
            document.type,
          ),
      );

    const document =
      await prisma.$transaction(
        async (transaction) => {
          if (
            previousDocuments.length >
            0
          ) {
            await transaction.kycDocument.deleteMany({
              where: {
                id: {
                  in: previousDocuments.map(
                    (item) => item.id,
                  ),
                },
              },
            });
          }

          const created =
            await transaction.kycDocument.create({
              data: {
                kycCaseId:
                  kycCase.id,

                type:
                  prismaDocumentType,

                status:
                  DocumentStatus.PENDING,

                storagePath:
                  upload.path,

                fileName:
                  upload.fileName,

                mimeType:
                  upload.mimeType,

                fileSizeBytes:
                  upload.fileSize,

                metadata: {
                  checksumSha256:
                    upload.checksum,
                },
              },
            });

          await transaction.kycCase.update({
            where: {
              id: kycCase.id,
            },

            data: {
              status:
                KycStatus.IN_PROGRESS,

              rejectionCode: null,
              rejectionReason: null,
            },
          });

          return created;
        },
        {
          isolationLevel:
            Prisma.TransactionIsolationLevel
              .ReadCommitted,
        },
      );

    uploadedPath = null;

    await safelyDeleteStoredFiles(
      previousDocuments.map(
        (previous) =>
          previous.storagePath,
      ),
      "REPLACE_IDENTITY_DOCUMENT",
    );

    return {
      id: document.id,
      type,

      fileName:
        document.fileName ??
        upload.fileName,

      fileSize:
        getStoredFileSize(
          document.fileSizeBytes,
          upload.fileSize,
        ),

      mimeType:
        getStoredMimeType(
          document.mimeType,
          upload.mimeType,
        ),

      status: "UPLOADED",
    };
  } catch (error: unknown) {
    if (uploadedPath) {
      await safelyDeleteStoredFiles(
        [uploadedPath],
        "ROLLBACK_IDENTITY_DOCUMENT_UPLOAD",
      );
    }

    logKycServiceError(
      "UPLOAD_IDENTITY_DOCUMENT",
      error,
      {
        userId,
        kycCaseId: kycCase.id,
        documentType: type,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
      },
    );

    throw error;
  }
}

/* =========================================================
 * SELFIE
 * ======================================================= */

export async function uploadSelfie({
  userId,
  file,
}: {
  userId: string;
  file: File;
}): Promise<KycSelfieUploadResult> {
  const kycCase =
    await getOrCreateKycCase(
      userId,
    );

  assertKycCaseEditable(
    kycCase.status,
  );

  validateKycFile({
    file,

    maximumSize:
      MAX_SELFIE_SIZE,

    acceptedMimeTypes:
      SELFIE_MIME_TYPES,

    acceptedExtensions: [
      "jpg",
      "jpeg",
      "png",
      "webp",
    ],
  });

  let uploadedPath: string | null =
    null;

  try {
    const upload =
      await uploadPrivateKycFile({
        userId,
        category: "selfies",
        file,
      });

    uploadedPath = upload.path;

    const previousSelfies =
      kycCase.documents.filter(
        (document) =>
          document.type ===
          KycDocumentType.SELFIE,
      );

    const selfie =
      await prisma.$transaction(
        async (transaction) => {
          if (
            previousSelfies.length >
            0
          ) {
            await transaction.kycDocument.deleteMany({
              where: {
                id: {
                  in: previousSelfies.map(
                    (item) => item.id,
                  ),
                },
              },
            });
          }

          const created =
            await transaction.kycDocument.create({
              data: {
                kycCaseId:
                  kycCase.id,

                type:
                  KycDocumentType.SELFIE,

                status:
                  DocumentStatus.PENDING,

                storagePath:
                  upload.path,

                fileName:
                  upload.fileName,

                mimeType:
                  upload.mimeType,

                fileSizeBytes:
                  upload.fileSize,

                metadata: {
                  checksumSha256:
                    upload.checksum,
                },
              },
            });

          await transaction.kycCase.update({
            where: {
              id: kycCase.id,
            },

            data: {
              status:
                KycStatus.IN_PROGRESS,

              rejectionCode: null,
              rejectionReason: null,
            },
          });

          return created;
        },
        {
          isolationLevel:
            Prisma.TransactionIsolationLevel
              .ReadCommitted,
        },
      );

    uploadedPath = null;

    await safelyDeleteStoredFiles(
      previousSelfies.map(
        (previous) =>
          previous.storagePath,
      ),
      "REPLACE_SELFIE",
    );

    return {
      id: selfie.id,

      fileName:
        selfie.fileName ??
        upload.fileName,

      fileSize:
        getStoredFileSize(
          selfie.fileSizeBytes,
          upload.fileSize,
        ),

      mimeType:
        getStoredMimeType(
          selfie.mimeType,
          upload.mimeType,
        ),

      status: "UPLOADED",
    };
  } catch (error: unknown) {
    if (uploadedPath) {
      await safelyDeleteStoredFiles(
        [uploadedPath],
        "ROLLBACK_SELFIE_UPLOAD",
      );
    }

    logKycServiceError(
      "UPLOAD_SELFIE",
      error,
      {
        userId,
        kycCaseId: kycCase.id,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
      },
    );

    throw error;
  }
}

/* =========================================================
 * STATUS
 * ======================================================= */

export async function getKycStatus(
  userId: string,
): Promise<KycStatusPayload> {
  const kycCase =
    await getOrCreateKycCase(
      userId,
    );

  return {
    status:
      mapKycStatus(
        kycCase.status,
      ),

    submittedAt:
      kycCase.submittedAt,

    reviewedAt:
      kycCase.reviewedAt,

    approvedAt:
      kycCase.verifiedAt,

    rejectedAt:
      kycCase.status ===
      KycStatus.REJECTED
        ? kycCase.reviewedAt
        : null,

    rejectionReason:
      kycCase.rejectionReason,

    additionalInformationMessage:
      kycCase.status ===
      KycStatus.EXPIRED
        ? kycCase.reviewNotes ??
          "Your verification information must be updated."
        : null,

    reference:
      kycCase.id,
  };
}

/* =========================================================
 * REVIEW
 * ======================================================= */

export async function getKycReview(
  userId: string,
): Promise<KycReviewPayload> {
  const kycCase =
    await getOrCreateKycCase(
      userId,
    );

  const identityDocument =
    kycCase.documents.find(
      (document) =>
        IDENTITY_DOCUMENT_TYPES.includes(
          document.type,
        ),
    );

  const selfie =
    kycCase.documents.find(
      (document) =>
        document.type ===
        KycDocumentType.SELFIE,
    );

  const address =
    kycCase.user.addresses[0] ??
    null;

  const profile =
    kycCase.user.profile;

  const [
    documentUrl,
    selfieUrl,
  ] = await Promise.all([
    createPrivateKycSignedUrl(
      identityDocument?.storagePath,
    ),

    createPrivateKycSignedUrl(
      selfie?.storagePath,
    ),
  ]);

  const dateOfBirth =
    profile?.dateOfBirth instanceof
    Date
      ? profile.dateOfBirth
          .toISOString()
          .slice(0, 10)
      : "";

  return {
    status:
      mapKycStatus(
        kycCase.status,
      ),

    personalInformation: {
      firstName:
        kycCase.user.firstName,

      middleName:
        kycCase.user.middleName,

      lastName:
        kycCase.user.lastName,

      dateOfBirth,

      nationality:
        profile?.nationalityCode ??
        "",

      countryOfResidence:
        profile?.residenceCountryCode ??
        kycCase.user.countryCode,

      city:
        address?.city ??
        profile?.city ??
        "",

      postalCode:
        address?.postalCode ??
        profile?.postalCode ??
        "",

      address: [
        address?.line1,
        address?.line2,
      ]
        .filter(
          (
            value,
          ): value is string =>
            typeof value ===
              "string" &&
            value.trim().length >
              0,
        )
        .join(", "),

      email:
        kycCase.user.email,

      phone:
        kycCase.user.phone,
    },

    document:
      identityDocument
        ? {
            id:
              identityDocument.id,

            type:
              toClientDocumentType(
                identityDocument.type,
              ),

            fileName:
              identityDocument.fileName ??
              "Identity document",

            fileSize:
              identityDocument.fileSizeBytes ??
              0,

            mimeType:
              identityDocument.mimeType ??
              "application/octet-stream",

            url:
              documentUrl,

            status:
              mapDocumentStatus(
                identityDocument.status,
              ),
          }
        : null,

    selfie:
      selfie
        ? {
            id: selfie.id,

            fileName:
              selfie.fileName ??
              "KYC selfie",

            fileSize:
              selfie.fileSizeBytes ??
              0,

            mimeType:
              selfie.mimeType ??
              "application/octet-stream",

            url:
              selfieUrl,

            status:
              mapDocumentStatus(
                selfie.status,
              ),
          }
        : null,
  };
}
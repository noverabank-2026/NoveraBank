import {
  KycDocumentType,
  KycStatus,
} from "@prisma/client";

import {
  createKycJsonResponse,
  handleKycRouteError,
  KycApiError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getOrCreateKycCase,
  uploadIdentityDocument,
} from "@/lib/kyc/service";
import {
  deletePrivateKycFile,
  KycStorageError,
} from "@/lib/kyc/storage";
import type {
  ClientKycDocumentType,
} from "@/lib/kyc/types";
import {
  clientDocumentTypeSchema,
} from "@/lib/kyc/validation";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
 * CONFIGURATION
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
 * TYPES
 * ======================================================= */

type UploadedDocumentResponse = {
  id?: string;
  type: ClientKycDocumentType;
  fileName: string;
  fileSize: number;
  mimeType: string;
  path?: string;
  url?: string;
  status: "UPLOADED";
};

/* =========================================================
 * HELPERS
 * ======================================================= */

function normalizeClientDocumentType(
  value: string,
): ClientKycDocumentType {
  const normalized = value
    .trim()
    .toUpperCase();

  if (
    normalized ===
    "DRIVING_LICENSE"
  ) {
    return "DRIVER_LICENSE";
  }

  return normalized as ClientKycDocumentType;
}

function normalizePrismaDocumentType(
  value: ClientKycDocumentType,
): KycDocumentType {
  if (value === "DRIVER_LICENSE") {
    return KycDocumentType.DRIVING_LICENSE;
  }

  return value as KycDocumentType;
}

function getTextFormValue(
  formData: FormData,
  key: string,
): string | null {
  const value = formData.get(key);

  return typeof value === "string"
    ? value.trim()
    : null;
}

function isKycCaseLocked(
  status: KycStatus,
): boolean {
  return LOCKED_KYC_STATUSES.includes(
    status,
  );
}

function normalizeUploadedDocument(
  document: unknown,
  fallback: {
    type: ClientKycDocumentType;
    file: File;
  },
): UploadedDocumentResponse {
  const source =
    typeof document === "object" &&
    document !== null
      ? (document as Record<
          string,
          unknown
        >)
      : {};

  const rawType =
    typeof source.type === "string"
      ? normalizeClientDocumentType(
          source.type,
        )
      : fallback.type;

  return {
    id:
      typeof source.id === "string"
        ? source.id
        : undefined,

    type: rawType,

    fileName:
      typeof source.fileName ===
      "string"
        ? source.fileName
        : typeof source.originalFileName ===
            "string"
          ? source.originalFileName
          : fallback.file.name,

    fileSize:
      typeof source.fileSize ===
      "number"
        ? source.fileSize
        : typeof source.size ===
            "number"
          ? source.size
          : fallback.file.size,

    mimeType:
      typeof source.mimeType ===
      "string"
        ? source.mimeType
        : typeof source.contentType ===
            "string"
          ? source.contentType
          : fallback.file.type,

    path:
      typeof source.path === "string"
        ? source.path
        : typeof source.storagePath ===
            "string"
          ? source.storagePath
          : undefined,

    url:
      typeof source.url === "string"
        ? source.url
        : typeof source.signedUrl ===
            "string"
          ? source.signedUrl
          : undefined,

    status: "UPLOADED",
  };
}

/* =========================================================
 * POST — UPLOAD OR REPLACE IDENTITY DOCUMENT
 * ======================================================= */

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user =
      await requireKycUser();

    const formData =
      await request.formData();

    const file =
      formData.get("file");

    const rawType =
      getTextFormValue(
        formData,
        "documentType",
      ) ??
      getTextFormValue(
        formData,
        "type",
      );

    if (!(file instanceof File)) {
      throw new KycApiError({
        status: 400,
        code: "DOCUMENT_REQUIRED",
        message:
          "An identity document is required.",
      });
    }

    if (!rawType) {
      throw new KycApiError({
        status: 422,
        code:
          "DOCUMENT_TYPE_REQUIRED",
        message:
          "Select an identity document type.",
      });
    }

    const parsedType =
      clientDocumentTypeSchema.safeParse(
        rawType.toUpperCase(),
      );

    if (!parsedType.success) {
      throw new KycApiError({
        status: 422,
        code:
          "INVALID_DOCUMENT_TYPE",
        message:
          "The selected identity document type is invalid.",
      });
    }

    const clientType =
      normalizeClientDocumentType(
        parsedType.data,
      );

    const prismaType =
      normalizePrismaDocumentType(
        clientType,
      );

    if (
      !IDENTITY_DOCUMENT_TYPES.includes(
        prismaType,
      )
    ) {
      throw new KycApiError({
        status: 422,
        code:
          "UNSUPPORTED_DOCUMENT_TYPE",
        message:
          "This document type is not supported for identity verification.",
      });
    }

    try {
      const uploaded =
        await uploadIdentityDocument({
          userId: user.id,
          type: clientType,
          file,
        });

      const document =
        normalizeUploadedDocument(
          uploaded,
          {
            type: clientType,
            file,
          },
        );

      return createKycJsonResponse(
        {
          success: true,
          message:
            "Identity document uploaded successfully.",
          document,

          /*
           * Compatibility aliases for clients that read nested
           * response structures.
           */
          data: {
            document,
          },
        },
        201,
      );
    } catch (error: unknown) {
      if (
        error instanceof
        KycStorageError
      ) {
        throw new KycApiError({
          status: error.status,
          code: error.code,
          message: error.message,
        });
      }

      if (
        error instanceof Error &&
        error.message
          .toLowerCase()
          .includes(
            "can no longer be edited",
          )
      ) {
        throw new KycApiError({
          status: 409,
          code:
            "KYC_CASE_LOCKED",
          message: error.message,
        });
      }

      throw error;
    }
  } catch (error: unknown) {
    return handleKycRouteError(
      error,
    );
  }
}

/* =========================================================
 * DELETE — REMOVE CURRENT IDENTITY DOCUMENT
 * ======================================================= */

export async function DELETE(): Promise<Response> {
  try {
    const user =
      await requireKycUser();

    const kycCase =
      await getOrCreateKycCase(
        user.id,
      );

    if (
      isKycCaseLocked(
        kycCase.status,
      )
    ) {
      throw new KycApiError({
        status: 409,
        code: "KYC_CASE_LOCKED",
        message:
          "This verification application can no longer be edited.",
      });
    }

    const documents =
      await prisma.kycDocument.findMany({
        where: {
          kycCaseId:
            kycCase.id,

          type: {
            in: [
              ...IDENTITY_DOCUMENT_TYPES,
            ],
          },
        },

        select: {
          id: true,
          storagePath: true,
        },
      });

    if (
      documents.length === 0
    ) {
      return createKycJsonResponse(
        {
          success: true,
          message:
            "No identity document was stored.",
          document: null,
        },
        200,
      );
    }

    /*
     * Remove database records in a transaction first so the KYC
     * state is immediately consistent. Storage cleanup is then
     * attempted for every removed object.
     */
    await prisma.$transaction(
      async (transaction) => {
        await transaction.kycDocument.deleteMany({
          where: {
            id: {
              in: documents.map(
                (document) =>
                  document.id,
              ),
            },
          },
        });
      },
    );

    const cleanupResults =
      await Promise.allSettled(
        documents.map(
          (document) =>
            deletePrivateKycFile(
              document.storagePath,
            ),
        ),
      );

    const failedCleanupCount =
      cleanupResults.filter(
        (result) =>
          result.status ===
          "rejected",
      ).length;

    if (
      failedCleanupCount > 0
    ) {
      console.error(
        "[KYC_DOCUMENT_STORAGE_CLEANUP_PARTIAL_FAILURE]",
        {
          userId: user.id,
          kycCaseId:
            kycCase.id,
          failedCleanupCount,
        },
      );
    }

    return createKycJsonResponse(
      {
        success: true,
        message:
          "Identity document removed successfully.",
        document: null,
      },
      200,
    );
  } catch (error: unknown) {
    return handleKycRouteError(
      error,
    );
  }
}
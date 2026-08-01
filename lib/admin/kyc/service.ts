import {
  AuditActorType,
  DocumentStatus,
  KycDocumentType,
  KycStatus,
  Prisma,
  UserStatus,
} from "@prisma/client";

import {
  getOrCreatePrimaryNoveraAccount,
} from "@/lib/banking/account-provisioning";
import {
  getAdminKycCaseById,
  getAdminKycCases,
  getIdentityDocumentType,
  type AdminKycDetailsRecord,
  type AdminKycListRecord,
} from "@/lib/admin/kyc/queries";
import type {
  AdminKycActionResult,
  AdminKycCaseDetails,
  AdminKycDocument,
  AdminKycListFilters,
  AdminKycListItem,
  AdminKycListResult,
  ApproveKycInput,
  RejectKycInput,
  RequestKycInformationInput,
} from "@/lib/admin/kyc/types";
import {
  AdminKycError,
} from "@/lib/admin/kyc/types";
import {
  createPrivateKycSignedUrl,
} from "@/lib/kyc/storage";
import {
  sendKycApprovedEmail,
  sendKycMoreInformationEmail,
  sendKycRejectedEmail,
} from "@/lib/mail/kyc";
import { prisma } from "@/lib/prisma";

const REVIEWABLE_STATUSES: readonly KycStatus[] = [
  KycStatus.PENDING_REVIEW,
  KycStatus.MANUAL_REVIEW,
];

function fullName(
  firstName: string,
  middleName: string | null | undefined,
  lastName: string,
): string {
  return [firstName, middleName, lastName]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(" ");
}

function toIsoString(
  value: Date | null | undefined,
): string | null {
  return value?.toISOString() ?? null;
}

function serializeListItem(
  record: AdminKycListRecord,
): AdminKycListItem {
  return {
    id: record.id,
    reference: record.id,
    status: record.status,
    level: record.level,
    riskLevel: record.riskLevel,
    submittedAt: toIsoString(record.submittedAt),
    reviewedAt: toIsoString(record.reviewedAt),
    verifiedAt: toIsoString(record.verifiedAt),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    customer: {
      id: record.user.id,
      publicId: record.user.publicId,
      firstName: record.user.firstName,
      lastName: record.user.lastName,
      fullName: fullName(
        record.user.firstName,
        null,
        record.user.lastName,
      ),
      email: record.user.email,
      countryCode: record.user.countryCode,
      status: record.user.status,
    },
    identityDocumentType:
      getIdentityDocumentType(record),
    hasSelfie: record.documents.some(
      (document) =>
        document.type === KycDocumentType.SELFIE,
    ),
  };
}

async function serializeDocument(
  document: AdminKycDetailsRecord["documents"][number],
): Promise<AdminKycDocument> {
  return {
    id: document.id,
    type: document.type,
    status: document.status,
    fileName: document.fileName,
    mimeType: document.mimeType,
    fileSizeBytes: document.fileSizeBytes,
    issuingCountry: document.issuingCountry,
    issuedAt: toIsoString(document.issuedAt),
    expiresAt: toIsoString(document.expiresAt),
    rejectionReason: document.rejectionReason,
    signedUrl: await createPrivateKycSignedUrl(
      document.storagePath,
      300,
    ),
    createdAt: document.createdAt.toISOString(),
    updatedAt: document.updatedAt.toISOString(),
  };
}

async function serializeDetails(
  record: AdminKycDetailsRecord,
): Promise<AdminKycCaseDetails> {
  const address = record.user.addresses[0] ?? null;

  return {
    id: record.id,
    reference: record.id,
    provider: record.provider,
    providerCaseId: record.providerCaseId,
    status: record.status,
    level: record.level,
    riskLevel: record.riskLevel,
    submittedAt: toIsoString(record.submittedAt),
    reviewedAt: toIsoString(record.reviewedAt),
    verifiedAt: toIsoString(record.verifiedAt),
    expiresAt: toIsoString(record.expiresAt),
    rejectionCode: record.rejectionCode,
    rejectionReason: record.rejectionReason,
    reviewNotes: record.reviewNotes,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    customer: {
      id: record.user.id,
      publicId: record.user.publicId,
      firstName: record.user.firstName,
      middleName: record.user.middleName,
      lastName: record.user.lastName,
      fullName: fullName(
        record.user.firstName,
        record.user.middleName,
        record.user.lastName,
      ),
      email: record.user.email,
      phone: record.user.phone,
      countryCode: record.user.countryCode,
      status: record.user.status,
      dateOfBirth: toIsoString(
        record.user.profile?.dateOfBirth,
      ),
      nationalityCode:
        record.user.profile?.nationalityCode ?? null,
      residenceCountryCode:
        record.user.profile?.residenceCountryCode ?? null,
      city: record.user.profile?.city ?? null,
      postalCode:
        record.user.profile?.postalCode ?? null,
      address: address
        ? {
            line1: address.line1,
            line2: address.line2,
            city: address.city,
            stateRegion: address.stateRegion,
            postalCode: address.postalCode,
            countryCode: address.countryCode,
          }
        : null,
    },
    documents: await Promise.all(
      record.documents.map(serializeDocument),
    ),
  };
}

function assertReviewable(
  status: KycStatus,
): void {
  if (!REVIEWABLE_STATUSES.includes(status)) {
    throw new AdminKycError(
      "KYC_CASE_NOT_REVIEWABLE",
      `This KYC case cannot be reviewed while its status is ${status}.`,
      409,
    );
  }
}

async function sendDecisionEmailSafely(
  operation: () => Promise<{
    success: boolean;
    error?: string;
  }>,
  context: string,
): Promise<boolean> {
  try {
    const result = await operation();

    if (!result.success) {
      console.error("[ADMIN_KYC_EMAIL_ERROR]", {
        context,
        error: result.error,
      });
    }

    return result.success;
  } catch (error) {
    console.error("[ADMIN_KYC_EMAIL_UNEXPECTED_ERROR]", {
      context,
      error,
    });

    return false;
  }
}

export async function listAdminKycCases(
  filters: AdminKycListFilters,
): Promise<AdminKycListResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(
    100,
    Math.max(1, filters.pageSize ?? 20),
  );

  const { records, totalItems } =
    await getAdminKycCases({
      ...filters,
      page,
      pageSize,
    });

  return {
    cases: records.map(serializeListItem),
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages: Math.max(
        1,
        Math.ceil(totalItems / pageSize),
      ),
    },
  };
}

export async function getAdminKycCaseDetails(
  caseId: string,
): Promise<AdminKycCaseDetails> {
  const record = await getAdminKycCaseById(
    caseId,
  );

  if (!record) {
    throw new AdminKycError(
      "KYC_CASE_NOT_FOUND",
      "The KYC verification case was not found.",
      404,
    );
  }

  return serializeDetails(record);
}

export async function approveKycCase(
  input: ApproveKycInput,
): Promise<AdminKycActionResult> {
  const now = new Date();

  const decision = await prisma.$transaction(
    async (transaction) => {
      const currentCase =
        await transaction.kycCase.findUnique({
          where: {
            id: input.caseId,
          },
          include: {
            user: true,
            documents: true,
          },
        });

      if (!currentCase) {
        throw new AdminKycError(
          "KYC_CASE_NOT_FOUND",
          "The KYC verification case was not found.",
          404,
        );
      }

      assertReviewable(currentCase.status);

      const hasIdentityDocument =
        currentCase.documents.some(
          (document) =>
            document.type ===
              KycDocumentType.PASSPORT ||
            document.type ===
              KycDocumentType.NATIONAL_ID ||
            document.type ===
              KycDocumentType.DRIVING_LICENSE ||
            document.type ===
              KycDocumentType.RESIDENCE_PERMIT,
        );

      const hasSelfie =
        currentCase.documents.some(
          (document) =>
            document.type ===
            KycDocumentType.SELFIE,
        );

      if (!hasIdentityDocument || !hasSelfie) {
        throw new AdminKycError(
          "KYC_DOCUMENTS_INCOMPLETE",
          "The identity document and selfie are required before approval.",
          409,
        );
      }

      await transaction.kycDocument.updateMany({
        where: {
          kycCaseId: currentCase.id,
        },
        data: {
          status: DocumentStatus.APPROVED,
          rejectionReason: null,
        },
      });

      const updatedCase =
        await transaction.kycCase.update({
          where: {
            id: currentCase.id,
          },
          data: {
            status: KycStatus.VERIFIED,
            reviewedAt: now,
            verifiedAt: now,
            expiresAt: null,
            rejectionCode: null,
            rejectionReason: null,
            reviewNotes:
              input.reviewNote?.trim() || null,
          },
        });

      const updatedUser =
        await transaction.user.update({
          where: {
            id: currentCase.userId,
          },
          data: {
            status: UserStatus.ACTIVE,
          },
        });

      await transaction.auditLog.create({
        data: {
          actorId: input.adminId,
          actorType: AuditActorType.STAFF,
          action: "KYC_CASE_APPROVED",
          entityType: "KycCase",
          entityId: currentCase.id,
          beforeData: {
            status: currentCase.status,
            userStatus: currentCase.user.status,
          },
          afterData: {
            status: updatedCase.status,
            userStatus: updatedUser.status,
          },
          metadata: {
            customerId: currentCase.userId,
            reviewNote:
              input.reviewNote?.trim() || null,
          },
        },
      });

      return {
        caseId: updatedCase.id,
        userId: currentCase.userId,
        firstName: currentCase.user.firstName,
        email: currentCase.user.email,
        status: updatedCase.status,
        userStatus: updatedUser.status,
      };
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
      maxWait: 10_000,
      timeout: 20_000,
    },
  );

  let accountId: string | undefined;
  let iban: string | undefined;

  try {
    const accountResult =
      await getOrCreatePrimaryNoveraAccount({
        userId: decision.userId,
        currency: "EUR",
        displayName: "Novera Main Account",
        requireVerifiedKyc: true,
      });

    accountId = accountResult.account.id;
    iban = accountResult.account.iban;
  } catch (error) {
    console.error(
      "[ADMIN_KYC_ACCOUNT_PROVISION_ERROR]",
      {
        caseId: decision.caseId,
        userId: decision.userId,
        error,
      },
    );
  }

  const emailSent =
    await sendDecisionEmailSafely(
      () =>
        sendKycApprovedEmail({
          email: decision.email,
          firstName: decision.firstName,
          reference: decision.caseId,
        }),
      "APPROVED",
    );

  return {
    success: true,
    caseId: decision.caseId,
    userId: decision.userId,
    status: decision.status,
    userStatus: decision.userStatus,
    emailSent,
    accountId,
    iban,
    message:
      "The identity verification was approved successfully.",
  };
}

export async function rejectKycCase(
  input: RejectKycInput,
): Promise<AdminKycActionResult> {
  const reason = input.reason.trim();
  const now = new Date();

  const decision = await prisma.$transaction(
    async (transaction) => {
      const currentCase =
        await transaction.kycCase.findUnique({
          where: {
            id: input.caseId,
          },
          include: {
            user: true,
          },
        });

      if (!currentCase) {
        throw new AdminKycError(
          "KYC_CASE_NOT_FOUND",
          "The KYC verification case was not found.",
          404,
        );
      }

      assertReviewable(currentCase.status);

      await transaction.kycDocument.updateMany({
        where: {
          kycCaseId: currentCase.id,
        },
        data: {
          status: DocumentStatus.REJECTED,
          rejectionReason: reason,
        },
      });

      const updatedCase =
        await transaction.kycCase.update({
          where: {
            id: currentCase.id,
          },
          data: {
            status: KycStatus.REJECTED,
            reviewedAt: now,
            verifiedAt: null,
            rejectionCode:
              input.rejectionCode?.trim() ||
              "ADMIN_REJECTED",
            rejectionReason: reason,
            reviewNotes:
              input.internalNote?.trim() || null,
          },
        });

      const updatedUser =
        await transaction.user.update({
          where: {
            id: currentCase.userId,
          },
          data: {
            status: UserStatus.PENDING_KYC,
          },
        });

      await transaction.auditLog.create({
        data: {
          actorId: input.adminId,
          actorType: AuditActorType.STAFF,
          action: "KYC_CASE_REJECTED",
          entityType: "KycCase",
          entityId: currentCase.id,
          beforeData: {
            status: currentCase.status,
            userStatus: currentCase.user.status,
          },
          afterData: {
            status: updatedCase.status,
            userStatus: updatedUser.status,
            rejectionCode:
              updatedCase.rejectionCode,
          },
          metadata: {
            customerId: currentCase.userId,
            reason,
            internalNote:
              input.internalNote?.trim() || null,
          },
        },
      });

      return {
        caseId: updatedCase.id,
        userId: currentCase.userId,
        firstName: currentCase.user.firstName,
        email: currentCase.user.email,
        status: updatedCase.status,
        userStatus: updatedUser.status,
      };
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
      maxWait: 10_000,
      timeout: 20_000,
    },
  );

  const emailSent =
    await sendDecisionEmailSafely(
      () =>
        sendKycRejectedEmail({
          email: decision.email,
          firstName: decision.firstName,
          reference: decision.caseId,
          reason,
        }),
      "REJECTED",
    );

  return {
    success: true,
    caseId: decision.caseId,
    userId: decision.userId,
    status: decision.status,
    userStatus: decision.userStatus,
    emailSent,
    message:
      "The identity verification was rejected successfully.",
  };
}

export async function requestMoreKycInformation(
  input: RequestKycInformationInput,
): Promise<AdminKycActionResult> {
  const message = input.message.trim();
  const now = new Date();

  const decision = await prisma.$transaction(
    async (transaction) => {
      const currentCase =
        await transaction.kycCase.findUnique({
          where: {
            id: input.caseId,
          },
          include: {
            user: true,
          },
        });

      if (!currentCase) {
        throw new AdminKycError(
          "KYC_CASE_NOT_FOUND",
          "The KYC verification case was not found.",
          404,
        );
      }

      assertReviewable(currentCase.status);

      const updatedCase =
        await transaction.kycCase.update({
          where: {
            id: currentCase.id,
          },
          data: {
            // The current schema has no MORE_INFORMATION_REQUIRED
            // value. EXPIRED is already mapped by the client KYC
            // flow to MORE_INFORMATION_REQUIRED.
            status: KycStatus.EXPIRED,
            reviewedAt: now,
            verifiedAt: null,
            expiresAt: null,
            rejectionCode:
              "MORE_INFORMATION_REQUIRED",
            rejectionReason: null,
            reviewNotes: message,
          },
        });

      const updatedUser =
        await transaction.user.update({
          where: {
            id: currentCase.userId,
          },
          data: {
            status: UserStatus.PENDING_KYC,
          },
        });

      await transaction.auditLog.create({
        data: {
          actorId: input.adminId,
          actorType: AuditActorType.STAFF,
          action:
            "KYC_ADDITIONAL_INFORMATION_REQUESTED",
          entityType: "KycCase",
          entityId: currentCase.id,
          beforeData: {
            status: currentCase.status,
            userStatus: currentCase.user.status,
          },
          afterData: {
            status: updatedCase.status,
            userStatus: updatedUser.status,
          },
          metadata: {
            customerId: currentCase.userId,
            message,
          },
        },
      });

      return {
        caseId: updatedCase.id,
        userId: currentCase.userId,
        firstName: currentCase.user.firstName,
        email: currentCase.user.email,
        status: updatedCase.status,
        userStatus: updatedUser.status,
      };
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
      maxWait: 10_000,
      timeout: 20_000,
    },
  );

  const emailSent =
    await sendDecisionEmailSafely(
      () =>
        sendKycMoreInformationEmail({
          email: decision.email,
          firstName: decision.firstName,
          reference: decision.caseId,
          message,
        }),
      "MORE_INFORMATION_REQUIRED",
    );

  return {
    success: true,
    caseId: decision.caseId,
    userId: decision.userId,
    status: decision.status,
    userStatus: decision.userStatus,
    emailSent,
    message:
      "The request for additional information was sent successfully.",
  };
}

import type {
  DocumentStatus,
  KycDocumentType,
  KycLevel,
  KycStatus,
  RiskLevel,
} from "@prisma/client";

export type ClientKycStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "MORE_INFORMATION_REQUIRED";

export type ClientKycDocumentType =
  | "PASSPORT"
  | "NATIONAL_ID"
  | "DRIVER_LICENSE"
  | "RESIDENCE_PERMIT";

export type ClientKycDocumentStatus =
  | "UPLOADED"
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export type AuthenticatedKycUser = {
  id: string;
  publicId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  phone: string | null;
  countryCode: string;
  status: string;
};

export type KycPersonalInformationInput = {
  firstName: string;
  middleName?: string | null;
  lastName: string;
  dateOfBirth: string;
  nationalityCode: string;
  residenceCountryCode: string;
  phone?: string | null;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  stateRegion?: string | null;
  postalCode: string;
  countryCode: string;
};

export type KycDocumentUploadResult = {
  id: string;
  type: ClientKycDocumentType;
  fileName: string;
  fileSize: number | null;
  mimeType: string | null;
  status: ClientKycDocumentStatus;
};

export type KycSelfieUploadResult = {
  id: string;
  fileName: string;
  fileSize: number | null;
  mimeType: string | null;
  status: ClientKycDocumentStatus;
};

export type KycStatusPayload = {
  status: ClientKycStatus;
  submittedAt: Date | null;
  reviewedAt: Date | null;
  approvedAt: Date | null;
  rejectedAt: Date | null;
  rejectionReason: string | null;
  additionalInformationMessage: string | null;
  reference: string;
};

export type KycReviewPayload = {
  status: ClientKycStatus;
  personalInformation: {
    firstName: string;
    middleName: string | null;
    lastName: string;
    dateOfBirth: string;
    nationality: string;
    countryOfResidence: string;
    city: string;
    postalCode: string;
    address: string;
    email: string;
    phone: string | null;
  };
  document: {
    id: string;
    type: ClientKycDocumentType;
    fileName: string;
    fileSize: number | null;
    mimeType: string | null;
    url: string | null;
    status: ClientKycDocumentStatus;
  } | null;
  selfie: {
    id: string;
    fileName: string;
    fileSize: number | null;
    mimeType: string | null;
    url: string | null;
    status: ClientKycDocumentStatus;
  } | null;
};

export type KycStorageUpload = {
  path: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  checksum: string;
};

export type KycMailRecipient = {
  email: string;
  firstName: string;
};

export type KycMailContext = KycMailRecipient & {
  reference: string;
};

export type KycCaseSummary = {
  id: string;
  userId: string;
  status: KycStatus;
  level: KycLevel;
  riskLevel: RiskLevel;
  submittedAt: Date | null;
  reviewedAt: Date | null;
  verifiedAt: Date | null;
  expiresAt: Date | null;
  rejectionCode: string | null;
  rejectionReason: string | null;
  reviewNotes: string | null;
};

export type KycStoredDocumentSummary = {
  id: string;
  kycCaseId: string;
  type: KycDocumentType;
  status: DocumentStatus;
  storagePath: string;
  fileName: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  rejectionReason: string | null;
};

import type {
  DocumentStatus,
  KycDocumentType,
  KycLevel,
  KycStatus,
  RiskLevel,
  UserStatus,
} from "@prisma/client";

export type AdminKycDecision =
  | "APPROVE"
  | "REJECT"
  | "REQUEST_INFORMATION";

export type AdminKycListFilters = {
  search?: string;
  status?: KycStatus;
  page?: number;
  pageSize?: number;
};

export type AdminKycCustomer = {
  id: string;
  publicId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  fullName: string;
  email: string;
  phone: string | null;
  countryCode: string;
  status: UserStatus;
  dateOfBirth: string | null;
  nationalityCode: string | null;
  residenceCountryCode: string | null;
  city: string | null;
  postalCode: string | null;
  address: {
    line1: string;
    line2: string | null;
    city: string;
    stateRegion: string | null;
    postalCode: string;
    countryCode: string;
  } | null;
};

export type AdminKycDocument = {
  id: string;
  type: KycDocumentType;
  status: DocumentStatus;
  fileName: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  issuingCountry: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  rejectionReason: string | null;
  signedUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminKycListItem = {
  id: string;
  reference: string;
  status: KycStatus;
  level: KycLevel;
  riskLevel: RiskLevel;
  submittedAt: string | null;
  reviewedAt: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  customer: Pick<
    AdminKycCustomer,
    | "id"
    | "publicId"
    | "firstName"
    | "lastName"
    | "fullName"
    | "email"
    | "countryCode"
    | "status"
  >;
  identityDocumentType: KycDocumentType | null;
  hasSelfie: boolean;
};

export type AdminKycCaseDetails = {
  id: string;
  reference: string;
  provider: string | null;
  providerCaseId: string | null;
  status: KycStatus;
  level: KycLevel;
  riskLevel: RiskLevel;
  submittedAt: string | null;
  reviewedAt: string | null;
  verifiedAt: string | null;
  expiresAt: string | null;
  rejectionCode: string | null;
  rejectionReason: string | null;
  reviewNotes: string | null;
  createdAt: string;
  updatedAt: string;
  customer: AdminKycCustomer;
  documents: AdminKycDocument[];
};

export type AdminKycPagination = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type AdminKycListResult = {
  cases: AdminKycListItem[];
  pagination: AdminKycPagination;
};

export type ApproveKycInput = {
  adminId: string;
  caseId: string;
  reviewNote?: string | null;
};

export type RejectKycInput = {
  adminId: string;
  caseId: string;
  reason: string;
  rejectionCode?: string | null;
  internalNote?: string | null;
};

export type RequestKycInformationInput = {
  adminId: string;
  caseId: string;
  message: string;
};

export type AdminKycActionResult = {
  success: true;
  caseId: string;
  userId: string;
  status: KycStatus;
  userStatus: UserStatus;
  emailSent: boolean;
  accountId?: string;
  iban?: string;
  message: string;
};

export class AdminKycError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(
    code: string,
    message: string,
    status = 400,
  ) {
    super(message);
    this.name = "AdminKycError";
    this.code = code;
    this.status = status;
  }
}

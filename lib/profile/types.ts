import type {
  AccountStatus,
  KycStatus,
  RiskLevel,
  UserRole,
  UserStatus,
} from "@prisma/client";

/**
 * Local mirror of the Prisma ProfileAuditAction enum.
 *
 * It intentionally avoids importing ProfileAuditAction from @prisma/client
 * so this file remains compilable even before Prisma Client is regenerated.
 * The values must stay aligned with prisma/schema.prisma.
 */
export type ProfileAuditAction =
  | "CONTACT_UPDATED"
  | "ADDRESS_UPDATED"
  | "PASSWORD_CHANGED"
  | "EMAIL_VERIFIED"
  | "PHONE_VERIFIED";

export type ProfileMoney = {
  amount: string;
  currency: string;
};

export type ProfileIdentity = {
  id: string;
  publicId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  fullName: string;
  email: string;
  phone: string | null;
  phoneCountryCode: string | null;
  countryCode: string;
  role: UserRole;
  status: UserStatus;
  preferredLanguage: string;
  timezone: string;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CustomerProfileDetails = {
  id: string;
  userId: string;
  dateOfBirth: string;
  nationalityCode: string;
  residenceCountryCode: string;
  avatarUrl: string | null;
  avatarPath: string | null;
  streetAddress: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  occupation: string | null;
  employerName: string | null;
  annualIncome: string | null;
  incomeCurrency: string | null;
  sourceOfFunds: string | null;
  taxResidenceCountry: string | null;
  taxIdentificationNo: string | null;
  riskLevel: RiskLevel;
  preferredLanguage: string;
  timezone: string;
  createdAt: string;
  updatedAt: string;
};

export type ProfileAddress = {
  id: string;
  label: string | null;
  line1: string;
  line2: string | null;
  city: string;
  stateRegion: string | null;
  postalCode: string;
  countryCode: string;
  isPrimary: boolean;
  isVerified: boolean;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProfileAccountSummary = {
  id: string;
  publicId: string;
  accountNumber: string;
  iban: string | null;
  normalizedIban: string | null;
  bic: string | null;
  displayName: string | null;
  currency: string;
  countryCode: string;
  status: AccountStatus;
  availableBalance: string;
  currentBalance: string;
  reservedBalance: string;
  openedAt: string | null;
};

export type ProfileKycSummary = {
  id: string;
  status: KycStatus;
  riskLevel: RiskLevel;
  submittedAt: string | null;
  reviewedAt: string | null;
  verifiedAt: string | null;
  expiresAt: string | null;
};

export type ProfileSecuritySummary = {
  twoFactorEnabled: boolean;
  passwordChangedAt: string | null;
  lastLoginAt: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
};

export type ProfileResponse = {
  success: true;
  profile: {
    identity: ProfileIdentity;
    customerProfile: CustomerProfileDetails | null;
    primaryAddress: ProfileAddress | null;
    primaryAccount: ProfileAccountSummary | null;
    kyc: ProfileKycSummary | null;
    security: ProfileSecuritySummary;
  };
};

export type UpdateProfileContactInput = {
  email?: string;
  phone?: string | null;
  phoneCountryCode?: string | null;
};

export type UpdateProfileAddressInput = {
  streetAddress: string;
  addressLine2?: string | null;
  city: string;
  state?: string | null;
  postalCode: string;
  countryCode: string;
};

export type ChangeProfilePasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type VerifyProfileEmailInput = {
  code: string;
};

export type VerifyProfilePhoneInput = {
  code: string;
};

export type UpdateProfileContactResult = {
  success: true;
  contact: {
    email: string;
    phone: string | null;
    phoneCountryCode: string | null;
    emailVerifiedAt: string | null;
    phoneVerifiedAt: string | null;
  };
  emailVerificationRequired: boolean;
  phoneVerificationRequired: boolean;
  message: string;
};

export type UpdateProfileAddressResult = {
  success: true;
  address: ProfileAddress;
  message: string;
};

export type ChangeProfilePasswordResult = {
  success: true;
  passwordChangedAt: string;
  sessionsRevoked: number;
  message: string;
};

export type ProfileVerificationDispatchResult = {
  success: true;
  expiresAt: string;
  message: string;
};

export type ProfileVerificationResult = {
  success: true;
  verifiedAt: string;
  message: string;
};

export type ProfileAuditContext = {
  userId: string;
  action: ProfileAuditAction;
  field: string;
  oldValue?: string | null;
  newValue?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type ProfilePhoneVerificationRecord = {
  id: string;
  userId: string;
  phone: string;
  attempts: number;
  expiresAt: Date;
  verifiedAt: Date | null;
  createdAt: Date;
};

export type ProfileEmailChangeRequestRecord = {
  id: string;
  userId: string;
  newEmail: string;
  expiresAt: Date;
  verifiedAt: Date | null;
  createdAt: Date;
};

export type ProfileSuccessResponse<T> = {
  success: true;
  data: T;
  message?: string;
};

export type ProfileErrorResponse = {
  success: false;
  code: ProfileErrorCode;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

export type ProfileErrorCode =
  | "UNAUTHORIZED"
  | "USER_NOT_FOUND"
  | "PROFILE_NOT_FOUND"
  | "ADDRESS_NOT_FOUND"
  | "EMAIL_ALREADY_IN_USE"
  | "PHONE_ALREADY_IN_USE"
  | "INVALID_CURRENT_PASSWORD"
  | "PASSWORD_MISMATCH"
  | "PASSWORD_REUSE_NOT_ALLOWED"
  | "INVALID_VERIFICATION_CODE"
  | "VERIFICATION_CODE_EXPIRED"
  | "VERIFICATION_ATTEMPTS_EXCEEDED"
  | "EMAIL_CHANGE_NOT_FOUND"
  | "PHONE_VERIFICATION_NOT_FOUND"
  | "VALIDATION_ERROR"
  | "PROFILE_UPDATE_FAILED"
  | "PASSWORD_CHANGE_FAILED"
  | "VERIFICATION_FAILED";

export class ProfileError extends Error {
  readonly code: ProfileErrorCode;
  readonly status: number;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(
    code: ProfileErrorCode,
    message: string,
    status = 400,
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ProfileError";
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export type AsyncProfileState<T> = {
  data: T | null;
  loading: boolean;
  submitting: boolean;
  error: string | null;
};

export type ProfileDateValue = Date | string | null;

export function buildProfileFullName(input: {
  firstName: string;
  middleName?: string | null;
  lastName: string;
}): string {
  return [input.firstName, input.middleName, input.lastName]
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    )
    .map((value) => value.trim())
    .join(" ");
}
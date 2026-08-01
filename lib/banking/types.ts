import type {
  AccountOwnershipType,
  AccountStatus,
  AccountType,
} from "@prisma/client";

export type GeneratedNoveraIban = {
  iban: string;
  formattedIban: string;
  countryCode: "DE";
  checkDigits: string;
  bankCode: string;
  accountNumber: string;
};

export type NoveraAccountSummary = {
  id: string;
  publicId: string;
  userId: string;
  ledgerAccountId: string;
  accountNumber: string;
  iban: string;
  normalizedIban: string;
  bankCode: string;
  bic: string | null;
  type: AccountType;
  ownershipType: AccountOwnershipType;
  status: AccountStatus;
  currency: string;
  displayName: string | null;
  availableBalance: string;
  currentBalance: string;
  reservedBalance: string;
  countryCode: string;
  openedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type ProvisionNoveraAccountInput = {
  userId: string;
  currency?: string;
  displayName?: string | null;
  requireVerifiedKyc?: boolean;
};

export type ProvisionNoveraAccountResult = {
  created: boolean;
  account: NoveraAccountSummary;
};

export type AccountProvisioningErrorCode =
  | "USER_NOT_FOUND"
  | "USER_DELETED"
  | "INVALID_USER_ROLE"
  | "USER_ACCOUNT_RESTRICTED"
  | "KYC_NOT_VERIFIED"
  | "INVALID_CURRENCY"
  | "ACCOUNT_NUMBER_GENERATION_FAILED"
  | "ACCOUNT_PROVISIONING_FAILED";

export class AccountProvisioningError extends Error {
  readonly code: AccountProvisioningErrorCode;
  readonly status: number;

  constructor(
    code: AccountProvisioningErrorCode,
    message: string,
    status = 400,
  ) {
    super(message);
    this.name = "AccountProvisioningError";
    this.code = code;
    this.status = status;
  }
}

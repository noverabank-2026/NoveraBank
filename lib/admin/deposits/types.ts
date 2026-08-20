import type {
  TransactionStatus,
} from "@prisma/client";

export const ADMIN_DEPOSIT_ACTIONS = [
  "APPROVE",
  "MARK_UNCONFIRMED",
  "CANCEL",
] as const;

export type AdminDepositAction =
  (typeof ADMIN_DEPOSIT_ACTIONS)[number];

export type AdminDepositMethod =
  | "BANK_TRANSFER"
  | "CRYPTO_USDT_TRC20"
  | "UNKNOWN";

export type DepositProofStatus =
  | "NOT_UPLOADED"
  | "UPLOADED"
  | "VERIFIED"
  | "REJECTED";

export type AdminDepositProof = {
  status: DepositProofStatus;
  storagePath: string | null;
  fileName: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  uploadedAt: string | null;
};

export type AdminDepositMetadata = {
  version?: number | string;
  lifecycleStatus?: string;
  method?: AdminDepositMethod;
  instructions?: Record<string, unknown>;
  proof: AdminDepositProof;
  expiresAt?: string | null;
  confirmedByCustomerAt?: string | null;
  creditedAt?: string | null;
  adminDecision?: {
    action: AdminDepositAction;
    adminId: string;
    reason?: string;
    note?: string;
    decidedAt: string;
  } | null;
  [key: string]: unknown;
};

export type AdminDepositCustomer = {
  id: string;
  publicId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string | null;
  countryCode: string | null;
};

export type AdminDepositAccount = {
  id: string;
  publicId: string;
  displayName: string | null;
  accountNumber: string;
  iban: string | null;
  currency: string;
  status: string;
  availableBalance: number;
  currentBalance: number;
};

export type AdminDepositPaymentMethod = {
  id: string | null;
  publicId: string | null;
  code: string | null;
  displayName: string | null;
  method: AdminDepositMethod;
};

export type AdminDepositListItem = {
  id: string;
  publicId: string;
  reference: string;
  amount: number;
  fee: number;
  netAmount: number;
  currency: string;
  status: TransactionStatus;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  failedAt: string | null;
  confirmedByCustomerAt: string | null;
  proof: AdminDepositProof;
  customer: AdminDepositCustomer;
  account: Pick<
    AdminDepositAccount,
    | "id"
    | "publicId"
    | "displayName"
    | "accountNumber"
    | "iban"
    | "currency"
  >;
  paymentMethod: AdminDepositPaymentMethod;
};

export type AdminDepositDetails =
  AdminDepositListItem & {
    account: AdminDepositAccount;
    provider: {
      id: string | null;
      publicId: string | null;
      code: string | null;
      name: string | null;
    };
    providerReference: string | null;
    transaction: {
      id: string;
      publicId: string;
      reference: string;
      status: TransactionStatus;
      completedAt: string | null;
    } | null;
    metadata: AdminDepositMetadata;
  };

export type AdminDepositListInput = {
  page: number;
  pageSize: number;
  search?: string;
  status?: TransactionStatus;
  method?: AdminDepositMethod;
};

export type AdminDepositListResult = {
  items: AdminDepositListItem[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
  summary: {
    total: number;
    awaitingReview: number;
    completed: number;
    failed: number;
    cancelled: number;
  };
};

export type ApproveDepositInput = {
  action: "APPROVE";
  note?: string;
};

export type MarkDepositUnconfirmedInput = {
  action: "MARK_UNCONFIRMED";
  reason: string;
};

export type CancelDepositInput = {
  action: "CANCEL";
  reason: string;
};

export type AdminDepositActionInput =
  | ApproveDepositInput
  | MarkDepositUnconfirmedInput
  | CancelDepositInput;

export type AdminDepositActionResult = {
  deposit: AdminDepositDetails;
  notificationCreated: boolean;
  email: {
    template:
      | "DEPOSIT_APPROVED"
      | "DEPOSIT_UNCONFIRMED"
      | "DEPOSIT_CANCELLED";
    recipient: string;
    customerName: string;
    amount: number;
    currency: string;
    reference: string;
    reason?: string;
  };
};

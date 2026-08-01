import type {
  AccountStatus,
  TransferStatus,
  TransferType,
} from "@prisma/client";

export type TransferRecipientMethod = "NOVERA_USER" | "IBAN";
export type TransferDisplayStatus =
  | "DRAFT"
  | "QUOTED"
  | "AUTHORIZATION_REQUIRED"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED"
  | "REVERSED"
  | "CANCELLED";

export type TransferSourceAccount = {
  id: string;
  publicId: string;
  displayName: string;
  maskedAccountNumber: string;
  maskedIban: string | null;
  availableBalance: string;
  formattedAvailableBalance: string;
  currency: string;
  status: AccountStatus;
  eligible: boolean;
};

export type NoveraRecipient = {
  id: string;
  userId: string;
  accountId: string;
  displayName: string;
  maskedIdentifier: string;
  verified: boolean;
};

export type ResolvedIbanRecipient = {
  userId: string;
  accountId: string;
  displayName: string;
  iban: string;
  formattedIban: string;
  currency: string;
  verified: boolean;
};

export type TransferQuotePayload = {
  quoteId: string;
  userId: string;
  sourceAccountId: string;
  recipientAccountId: string;
  amount: string;
  fee: string;
  totalDebit: string;
  currency: string;
  expiresAt: string;
};

export type TransferQuote = TransferQuotePayload & {
  token: string;
  transferType: "INSTANT";
  processingTime: "INSTANT";
  formattedAmount: string;
  formattedFee: string;
  formattedTotalDebit: string;
};

export type TransferQuotePreview = {
  amount: string;
  fee: string;
  totalDebit: string;
  currency: string;
  formattedFee: string;
  formattedTotalDebit: string;
  transferTypeLabel: string;
  processingTimeLabel: string;
};

export type TransferReviewData = {
  sourceAccountName: string;
  recipientName: string;
  recipientIdentifier: string;
  formattedAmount: string;
  formattedFee: string;
};

export type TransferConfirmationInput = {
  userId: string;
  quoteToken: string;
  idempotencyKey: string;
  confirmationCode?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type TransferConfirmationResult = {
  transferId: string;
  transactionId: string;
  reference: string;
  status: TransferStatus;
  amount: string;
  currency: string;
  completedAt: string | null;
};

export type TransferHistoryItemData = {
  id: string;
  reference: string;
  direction: "INCOMING" | "OUTGOING";
  counterpartyName: string;
  amount: string;
  formattedAmount: string;
  currency: string;
  status: TransferDisplayStatus;
  createdAt: string;
  formattedDate: string;
};

export type TransferMailContext = {
  sender: {
    firstName: string;
    fullName: string;
    email: string;
    maskedAccount: string;
  };
  recipient: {
    firstName: string;
    fullName: string;
    email: string;
    maskedAccount: string;
  };
  amount: string;
  currency: string;
  formattedAmount: string;
  reference: string;
  transferId: string;
  completedAt: string;
};

export type TransferQueryRecord = {
  id: string;
  reference: string;
  status: TransferStatus;
  type: TransferType;
  amount: unknown;
  currency: string;
  createdAt: Date;
  completedAt: Date | null;
};

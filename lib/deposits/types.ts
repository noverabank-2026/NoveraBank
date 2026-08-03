import type {
  Prisma,
  TransactionStatus,
} from "@prisma/client";

import type {
  DepositLifecycleStatus,
  DepositMethod,
  DepositProofStatus,
} from "@/lib/deposits/enums";

export type BankTransferConfiguration = {
  bankName: string;
  accountHolderName: string;
  iban: string;
  bic: string;
  paymentReferenceFormat: string;
  minimumAmount: number;
  maximumAmount: number;
  processingTime: string;
  instructions: string;
};

export type CryptoUsdtConfiguration = {
  network: "TRC20";
  walletAddress: string;
  minimumAmount: number;
  maximumAmount: number;
  confirmationTime: string;
  instructions: string;
  warning: string;
};

export type DepositMethodConfiguration =
  | {
      method: "BANK_TRANSFER";
      paymentMethodId: string;
      paymentMethodPublicId: string;
      code: string;
      displayName: string;
      priority: number;
      configuration: BankTransferConfiguration;
    }
  | {
      method: "CRYPTO_USDT_TRC20";
      paymentMethodId: string;
      paymentMethodPublicId: string;
      code: string;
      displayName: string;
      priority: number;
      configuration: CryptoUsdtConfiguration;
    };

export type BankInstructionSnapshot = {
  method: "BANK_TRANSFER";
  bankName: string;
  accountHolderName: string;
  iban: string;
  bic: string;
  paymentReference: string;
  processingTime: string;
  instructions: string;
  minimumAmount: number;
  maximumAmount: number;
};

export type CryptoInstructionSnapshot = {
  method: "CRYPTO_USDT_TRC20";
  asset: "USDT";
  network: "TRC20";
  walletAddress: string;
  amountUsdt: number;
  exchangeRate: number;
  exchangeRateProvider: string;
  exchangeRateEffectiveAt: string;
  confirmationTime: string;
  instructions: string;
  warning: string;
  minimumAmount: number;
  maximumAmount: number;
};

export type DepositInstructionSnapshot =
  | BankInstructionSnapshot
  | CryptoInstructionSnapshot;

export type DepositProofSnapshot = {
  status: DepositProofStatus;
  storagePath: string | null;
  fileName: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  uploadedAt: string | null;
};

export type DepositMetadata = {
  version: 1;
  lifecycleStatus: DepositLifecycleStatus;
  method: DepositMethod;
  instructions: DepositInstructionSnapshot;
  proof: DepositProofSnapshot;
  expiresAt: string;
  confirmedByCustomerAt: string | null;
  creditedAt: string | null;
};

export type CreateDepositInput = {
  userId: string;
  accountId: string;
  method: DepositMethod;
  amount: number;
};

export type DepositRecord = {
  id: string;
  publicId: string;
  reference: string;
  userId: string;
  accountId: string;
  transactionId: string | null;
  providerId: string | null;
  paymentMethodId: string | null;
  amount: Prisma.Decimal;
  currency: string;
  fee: Prisma.Decimal;
  status: TransactionStatus;
  providerReference: string | null;
  failureReason: string | null;
  completedAt: Date | null;
  failedAt: Date | null;
  metadata: Prisma.JsonValue | null;
  createdAt: Date;
  updatedAt: Date;
};

export type DepositView = {
  id: string;
  publicId: string;
  reference: string;
  accountId: string;
  amount: number;
  currency: "EUR";
  fee: number;
  prismaStatus: TransactionStatus;
  lifecycleStatus: DepositLifecycleStatus;
  method: DepositMethod;
  instructions: DepositInstructionSnapshot;
  proof: DepositProofSnapshot;
  expiresAt: string;
  completedAt: string | null;
  failedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DepositMethodListResult = {
  methods: DepositMethodConfiguration[];
};

export type CreateDepositResult = {
  deposit: DepositView;
};
import type {
  Prisma,
  WithdrawalMethodType,
} from "@prisma/client";

import type {
  PAYMENT_CARD_BRANDS,
  SUPPORTED_MOBILE_WALLET_PROVIDERS,
} from "@/lib/withdraw/destinations/constants";

export type PaymentCardBrand =
  (typeof PAYMENT_CARD_BRANDS)[number];

export type MobileWalletProvider =
  (typeof SUPPORTED_MOBILE_WALLET_PROVIDERS)[number];

export type WithdrawalDestinationKind =
  | "BANK_ACCOUNT"
  | "PAYMENT_CARD"
  | "MOBILE_WALLET"
  | "NOVERA_WALLET";

export type WithdrawalDestinationBaseInput = {
  nickname?: string | null;
  accountHolderName: string;
  countryCode: string;
  currency: string;
  isDefault?: boolean;
};

export type BankDestinationInput =
  WithdrawalDestinationBaseInput & {
    type: "BANK_ACCOUNT";
    methodType: "BANK_TRANSFER";
    bankName?: string | null;
    iban: string;
    bic?: string | null;
  };

export type CardDestinationInput =
  WithdrawalDestinationBaseInput & {
    type: "PAYMENT_CARD";
    methodType: "DEBIT_CARD";
    cardBrand: PaymentCardBrand;
    cardLast4: string;
    cardExpiryMonth: number;
    cardExpiryYear: number;
    providerToken: string;
  };

export type MobileWalletDestinationInput =
  WithdrawalDestinationBaseInput & {
    type: "MOBILE_WALLET";
    methodType: "MOBILE_WALLET";
    walletProvider: MobileWalletProvider;
    walletIdentifier: string;
  };

export type NoveraWalletDestinationInput =
  WithdrawalDestinationBaseInput & {
    type: "NOVERA_WALLET";
    methodType: "NOVERA_WALLET";
    walletIdentifier: string;
  };

export type CreateWithdrawalDestinationInput =
  | BankDestinationInput
  | CardDestinationInput
  | MobileWalletDestinationInput
  | NoveraWalletDestinationInput;

export type UpdateWithdrawalDestinationInput = {
  nickname?: string | null;
  accountHolderName?: string;
  countryCode?: string;
  currency?: string;
  bankName?: string | null;
  bic?: string | null;
  walletProvider?: MobileWalletProvider | null;
  walletIdentifier?: string | null;
  isDefault?: boolean;
};

export const withdrawalDestinationSelect = {
  id: true,
  publicId: true,
  userId: true,
  methodType: true,
  nickname: true,
  accountHolderName: true,
  countryCode: true,
  currency: true,
  bankName: true,
  iban: true,
  normalizedIban: true,
  bic: true,
  cardBrand: true,
  cardLast4: true,
  cardExpiryMonth: true,
  cardExpiryYear: true,
  providerToken: true,
  walletProvider: true,
  walletIdentifier: true,
  isDefault: true,
  isVerified: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
} satisfies Prisma.WithdrawalDestinationSelect;

export type WithdrawalDestinationRecord =
  Prisma.WithdrawalDestinationGetPayload<{
    select: typeof withdrawalDestinationSelect;
  }>;

export type WithdrawalDestinationView = {
  id: string;
  publicId: string;
  methodType: WithdrawalMethodType;
  kind: WithdrawalDestinationKind;
  nickname: string | null;
  accountHolderName: string;
  countryCode: string;
  currency: string;
  bankName: string | null;
  maskedIban: string | null;
  bic: string | null;
  cardBrand: string | null;
  cardLast4: string | null;
  cardExpiryMonth: number | null;
  cardExpiryYear: number | null;
  walletProvider: string | null;
  maskedWalletIdentifier: string | null;
  isDefault: boolean;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DestinationEligibilityResult = {
  eligible: boolean;
  reasons: string[];
};

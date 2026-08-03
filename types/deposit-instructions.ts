import type {
  BankInstructionSnapshot,
  CryptoInstructionSnapshot,
  DepositInstructionSnapshot,
} from "@/lib/deposits/types";

export type BankDepositInstructions =
  BankInstructionSnapshot;

export type CryptoDepositInstructions =
  CryptoInstructionSnapshot;

export type DepositInstructions =
  DepositInstructionSnapshot;

export type BankInstructionField = {
  key:
    | "bankName"
    | "accountHolderName"
    | "iban"
    | "bic"
    | "paymentReference";
  label: string;
  value: string;
  copyable: boolean;
};

export type CryptoInstructionField = {
  key:
    | "network"
    | "walletAddress"
    | "amountUsdt";
  label: string;
  value: string;
  copyable: boolean;
};

export type DepositInstructionResponse = {
  success: boolean;
  depositId?: string;
  publicId?: string;
  reference?: string;
  amount?: number;
  currency?: "EUR";
  instructions?: DepositInstructions;
  message?: string;
  code?: string;
};

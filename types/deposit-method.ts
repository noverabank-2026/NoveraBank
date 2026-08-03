import type {
  DepositMethod,
} from "@/lib/deposits/enums";
import type {
  BankTransferConfiguration,
  CryptoUsdtConfiguration,
  DepositMethodConfiguration,
} from "@/lib/deposits/types";

export type DepositPaymentMethod =
  DepositMethodConfiguration;

export type BankTransferDepositMethod = {
  method: "BANK_TRANSFER";
  paymentMethodId: string;
  paymentMethodPublicId: string;
  code: string;
  displayName: string;
  priority: number;
  configuration: BankTransferConfiguration;
};

export type CryptoUsdtDepositMethod = {
  method: "CRYPTO_USDT_TRC20";
  paymentMethodId: string;
  paymentMethodPublicId: string;
  code: string;
  displayName: string;
  priority: number;
  configuration: CryptoUsdtConfiguration;
};

export type DepositMethodCode =
  | "NOVERA_BANK_TRANSFER_EUR"
  | "NOVERA_USDT_TRC20";

export type DepositMethodOption = {
  method: DepositMethod;
  code: DepositMethodCode;
  displayName: string;
  minimumAmount: number;
  maximumAmount: number;
  currency: "EUR";
  processingTime: string;
  enabled: true;
};

export type DepositMethodsResponse = {
  success: boolean;
  methods: DepositPaymentMethod[];
  message?: string;
  code?: string;
};

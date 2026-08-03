import {
  Prisma,
  WithdrawalMethodType,
} from "@prisma/client";

export type DefaultWithdrawalMethodDefinition = {
  code: string;
  name: string;
  provider: string;
  type: WithdrawalMethodType;
  country: string | null;
  currency: string | null;
  enabled: boolean;
  processingTimeMinutes: number | null;
  processingTimeDescription: string;
  minimumAmount: Prisma.Decimal;
  maximumAmount: Prisma.Decimal | null;
  fixedFee: Prisma.Decimal;
  percentageFee: Prisma.Decimal;
  supportsInstantWithdrawal: boolean;
  supportsRecurringWithdrawal: boolean;
  priority: number;
  metadata: Prisma.InputJsonObject;
};

export const DEFAULT_WITHDRAWAL_PROVIDER =
  "NOVERA_INTERNAL";

export const DEFAULT_WITHDRAWAL_CURRENCY = "EUR";

/**
 * Default methods shown on the Novera withdrawal page.
 *
 * Percentages are stored as decimal rates:
 * - 0.015 = 1.5%
 * - 0.01  = 1%
 */
export const DEFAULT_WITHDRAWAL_METHODS: readonly DefaultWithdrawalMethodDefinition[] =
  [
    {
      code: "BANK_TRANSFER",
      name: "Bank Transfer",
      provider: DEFAULT_WITHDRAWAL_PROVIDER,
      type: WithdrawalMethodType.BANK_TRANSFER,
      country: null,
      currency: DEFAULT_WITHDRAWAL_CURRENCY,
      enabled: true,
      processingTimeMinutes: 2_880,
      processingTimeDescription:
        "Bank transfers are typically processed within 1–2 business days.",
      minimumAmount: new Prisma.Decimal("10"),
      maximumAmount: new Prisma.Decimal("10000"),
      fixedFee: new Prisma.Decimal("0"),
      percentageFee: new Prisma.Decimal("0"),
      supportsInstantWithdrawal: false,
      supportsRecurringWithdrawal: false,
      priority: 10,
      metadata: {
        icon: "building",
        displayOrder: 1,
        customerDescription:
          "Transfer funds to your external bank account.",
        destinationType: "BANK_ACCOUNT",
      },
    },
    {
      code: "DEBIT_CARD",
      name: "Debit / Credit Card",
      provider: DEFAULT_WITHDRAWAL_PROVIDER,
      type: WithdrawalMethodType.DEBIT_CARD,
      country: null,
      currency: DEFAULT_WITHDRAWAL_CURRENCY,
      enabled: true,
      processingTimeMinutes: 30,
      processingTimeDescription:
        "Card withdrawals are typically processed within a few minutes.",
      minimumAmount: new Prisma.Decimal("10"),
      maximumAmount: new Prisma.Decimal("5000"),
      fixedFee: new Prisma.Decimal("0"),
      percentageFee: new Prisma.Decimal("0.015"),
      supportsInstantWithdrawal: false,
      supportsRecurringWithdrawal: false,
      priority: 20,
      metadata: {
        icon: "credit-card",
        displayOrder: 2,
        customerDescription:
          "Withdraw funds to an eligible saved payment card.",
        destinationType: "PAYMENT_CARD",
      },
    },
    {
      code: "MOBILE_WALLET",
      name: "Mobile Wallet",
      provider: DEFAULT_WITHDRAWAL_PROVIDER,
      type: WithdrawalMethodType.MOBILE_WALLET,
      country: null,
      currency: DEFAULT_WITHDRAWAL_CURRENCY,
      enabled: true,
      processingTimeMinutes: 30,
      processingTimeDescription:
        "Mobile wallet withdrawals are typically processed within a few minutes.",
      minimumAmount: new Prisma.Decimal("10"),
      maximumAmount: new Prisma.Decimal("3000"),
      fixedFee: new Prisma.Decimal("0"),
      percentageFee: new Prisma.Decimal("0.01"),
      supportsInstantWithdrawal: false,
      supportsRecurringWithdrawal: false,
      priority: 30,
      metadata: {
        icon: "smartphone",
        displayOrder: 3,
        customerDescription:
          "Withdraw funds to a supported mobile wallet.",
        destinationType: "MOBILE_WALLET",
      },
    },
    {
      code: "NOVERA_WALLET",
      name: "Novera Wallet",
      provider: DEFAULT_WITHDRAWAL_PROVIDER,
      type: WithdrawalMethodType.NOVERA_WALLET,
      country: null,
      currency: DEFAULT_WITHDRAWAL_CURRENCY,
      enabled: true,
      processingTimeMinutes: 1,
      processingTimeDescription:
        "Novera Wallet withdrawals are processed instantly.",
      minimumAmount: new Prisma.Decimal("1"),
      maximumAmount: new Prisma.Decimal("10000"),
      fixedFee: new Prisma.Decimal("0"),
      percentageFee: new Prisma.Decimal("0"),
      supportsInstantWithdrawal: true,
      supportsRecurringWithdrawal: false,
      priority: 40,
      metadata: {
        icon: "wallet",
        displayOrder: 4,
        customerDescription:
          "Move funds instantly to your Novera wallet.",
        destinationType: "NOVERA_WALLET",
      },
    },
  ] as const;

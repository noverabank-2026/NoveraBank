import {
  PaymentMethodStatus,
  PaymentMethodType,
  Prisma,
  PrismaClient,
} from "@prisma/client";

const prisma = new PrismaClient();

const BANK_TRANSFER_CODE =
  "NOVERA_BANK_TRANSFER_EUR";

const CRYPTO_USDT_TRC20_CODE =
  "NOVERA_USDT_TRC20";

const SUPPORTED_CURRENCY =
  "EUR";

type SeedResult = {
  code: string;
  displayName: string;
  created: boolean;
};

/**
 * Creates the Bank Transfer payment method only when it
 * does not already exist.
 *
 * Existing administrator configuration is never overwritten.
 */
async function seedBankTransferMethod(): Promise<SeedResult> {
  const existing =
    await prisma.paymentMethod.findUnique({
      where: {
        code: BANK_TRANSFER_CODE,
      },
      select: {
        id: true,
        code: true,
        displayName: true,
      },
    });

  if (existing) {
    return {
      code: existing.code,
      displayName:
        existing.displayName,
      created: false,
    };
  }

  const paymentMethod =
    await prisma.paymentMethod.create({
      data: {
        code: BANK_TRANSFER_CODE,

        type:
          PaymentMethodType.BANK_TRANSFER,

        displayName:
          "Bank Transfer",

        provider:
          "NOVERA_INTERNAL",

        providerId: null,

        countries: [],

        currencies: [
          SUPPORTED_CURRENCY,
        ],

        fixedFee:
          new Prisma.Decimal(0),

        percentageFee:
          new Prisma.Decimal(0),

        minimumAmount: null,

        maximumAmount: null,

        processingTimeMinutes:
          null,

        processingTimeDescription:
          null,

        status:
          PaymentMethodStatus.INACTIVE,

        priority: 10,

        logo: null,

        metadata: {
          method:
            "BANK_TRANSFER",

          configurationVersion: 1,

          bankName: "",

          accountHolderName: "",

          iban: "",

          bic: "",

          paymentReferenceFormat:
            "{REFERENCE}",

          instructions: "",
        },
      },

      select: {
        code: true,
        displayName: true,
      },
    });

  return {
    code: paymentMethod.code,
    displayName:
      paymentMethod.displayName,
    created: true,
  };
}

/**
 * Creates the USDT TRC20 payment method only when it
 * does not already exist.
 *
 * MOBILE_WALLET is used because the current Prisma enum
 * does not contain a dedicated CRYPTO payment method type.
 *
 * Existing administrator configuration is never overwritten.
 */
async function seedCryptoUsdtTrc20Method(): Promise<SeedResult> {
  const existing =
    await prisma.paymentMethod.findUnique({
      where: {
        code:
          CRYPTO_USDT_TRC20_CODE,
      },
      select: {
        id: true,
        code: true,
        displayName: true,
      },
    });

  if (existing) {
    return {
      code: existing.code,
      displayName:
        existing.displayName,
      created: false,
    };
  }

  const paymentMethod =
    await prisma.paymentMethod.create({
      data: {
        code:
          CRYPTO_USDT_TRC20_CODE,

        type:
          PaymentMethodType.MOBILE_WALLET,

        displayName:
          "Crypto USDT (TRC20)",

        provider:
          "NOVERA_INTERNAL",

        providerId: null,

        countries: [],

        currencies: [
          SUPPORTED_CURRENCY,
        ],

        fixedFee:
          new Prisma.Decimal(0),

        percentageFee:
          new Prisma.Decimal(0),

        minimumAmount: null,

        maximumAmount: null,

        processingTimeMinutes:
          null,

        processingTimeDescription:
          null,

        status:
          PaymentMethodStatus.INACTIVE,

        priority: 20,

        logo: null,

        metadata: {
          method:
            "CRYPTO_USDT_TRC20",

          configurationVersion: 1,

          asset: "USDT",

          network: "TRC20",

          walletAddress: "",

          instructions: "",

          warning: "",
        },
      },

      select: {
        code: true,
        displayName: true,
      },
    });

  return {
    code: paymentMethod.code,
    displayName:
      paymentMethod.displayName,
    created: true,
  };
}

async function main(): Promise<void> {
  console.log(
    "[DEPOSIT_PAYMENT_METHODS_SEED] Starting...",
  );

  const results =
    await prisma.$transaction(
      async () => {
        const bankTransfer =
          await seedBankTransferMethod();

        const cryptoUsdt =
          await seedCryptoUsdtTrc20Method();

        return [
          bankTransfer,
          cryptoUsdt,
        ];
      },
      {
        isolationLevel:
          Prisma
            .TransactionIsolationLevel
            .Serializable,
      },
    );

  for (const result of results) {
    console.log(
      result.created
        ? `[DEPOSIT_PAYMENT_METHODS_SEED] Created: ${result.displayName} (${result.code})`
        : `[DEPOSIT_PAYMENT_METHODS_SEED] Already exists: ${result.displayName} (${result.code})`,
    );
  }

  console.log(
    "[DEPOSIT_PAYMENT_METHODS_SEED] Completed successfully.",
  );
}

main()
  .catch((error: unknown) => {
    console.error(
      "[DEPOSIT_PAYMENT_METHODS_SEED_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
          }
        : error,
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
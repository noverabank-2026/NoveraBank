import {
  Prisma,
  PrismaClient,
} from "@prisma/client";

const prisma =
  new PrismaClient();

function readRequiredEnvironmentVariable(
  name: string,
): string {
  const value =
    process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}.`,
    );
  }

  return value;
}

function parsePositiveRate(
  rawValue: string,
): Prisma.Decimal {
  const normalized =
    rawValue
      .trim()
      .replace(",", ".");

  const numericValue =
    Number(normalized);

  if (
    !Number.isFinite(
      numericValue,
    ) ||
    numericValue <= 0
  ) {
    throw new Error(
      "DEPOSIT_EUR_USDT_RATE must be a positive number.",
    );
  }

  return new Prisma.Decimal(
    normalized,
  );
}

function parseOptionalExpiryDate(
  rawValue:
    | string
    | undefined,
): Date | null {
  const normalized =
    rawValue?.trim();

  if (!normalized) {
    return null;
  }

  const date =
    new Date(normalized);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    throw new Error(
      "DEPOSIT_EUR_USDT_RATE_EXPIRES_AT must be a valid ISO date.",
    );
  }

  if (
    date.getTime() <=
    Date.now()
  ) {
    throw new Error(
      "DEPOSIT_EUR_USDT_RATE_EXPIRES_AT must be in the future.",
    );
  }

  return date;
}

async function main(): Promise<void> {
  const rawRate =
    readRequiredEnvironmentVariable(
      "DEPOSIT_EUR_USDT_RATE",
    );

  const provider =
    readRequiredEnvironmentVariable(
      "DEPOSIT_EUR_USDT_RATE_PROVIDER",
    );

  const rate =
    parsePositiveRate(
      rawRate,
    );

  const effectiveAt =
    new Date();

  const expiresAt =
    parseOptionalExpiryDate(
      process.env
        .DEPOSIT_EUR_USDT_RATE_EXPIRES_AT,
    );

  const createdRate =
    await prisma.exchangeRate.create({
      data: {
        baseCurrency:
          "EUR",

        quoteCurrency:
          "USDT",

        rate,

        provider,

        effectiveAt,

        expiresAt,
      },

      select: {
        id: true,
        baseCurrency: true,
        quoteCurrency: true,
        rate: true,
        provider: true,
        effectiveAt: true,
        expiresAt: true,
        createdAt: true,
      },
    });

  console.log(
    "[EUR_USDT_RATE_CREATED]",
    {
      id:
        createdRate.id,

      pair:
        `${createdRate.baseCurrency}/${createdRate.quoteCurrency}`,

      rate:
        createdRate.rate.toString(),

      provider:
        createdRate.provider,

      effectiveAt:
        createdRate.effectiveAt.toISOString(),

      expiresAt:
        createdRate.expiresAt?.toISOString() ??
        null,
    },
  );
}

main()
  .catch(
    (
      error: unknown,
    ) => {
      console.error(
        "[EUR_USDT_RATE_SEED_ERROR]",
        error instanceof Error
          ? {
              name:
                error.name,

              message:
                error.message,

              stack:
                process.env.NODE_ENV ===
                "development"
                  ? error.stack
                  : undefined,
            }
          : error,
      );

      process.exitCode = 1;
    },
  )
  .finally(
    async () => {
      await prisma.$disconnect();
    },
  );
import {
  Prisma,
} from "@prisma/client";

import {
  ExchangeRateProviderError,
  fetchLiveEurUsdtRate,
} from "@/lib/deposits/exchange-rate-provider";
import {
  getLatestEurUsdtRate,
} from "@/lib/deposits/queries";
import { prisma } from "@/lib/prisma";

const DEFAULT_RATE_CACHE_SECONDS =
  5 * 60;

const DEFAULT_FALLBACK_MAX_AGE_SECONDS =
  24 * 60 * 60;

const MAXIMUM_RATE_CACHE_SECONDS =
  60 * 60;

const MAXIMUM_FALLBACK_AGE_SECONDS =
  7 * 24 * 60 * 60;

export type DepositExchangeRate = {
  baseCurrency: "EUR";
  quoteCurrency: "USDT";

  /**
   * Number of USDT corresponding to one EUR.
   *
   * Example:
   * 1 EUR = 1.086956521739 USDT
   */
  rate: number;

  provider: string;
  effectiveAt: Date;
  expiresAt: Date | null;
};

type StoredExchangeRate = {
  rate: Prisma.Decimal;
  provider: string;
  effectiveAt: Date;
  expiresAt: Date | null;
};

function readPositiveIntegerEnvironmentVariable({
  name,
  fallback,
  maximum,
}: {
  name: string;
  fallback: number;
  maximum: number;
}): number {
  const rawValue =
    process.env[name]?.trim();

  if (!rawValue) {
    return fallback;
  }

  const parsedValue =
    Number(rawValue);

  if (
    !Number.isFinite(parsedValue) ||
    parsedValue <= 0
  ) {
    console.warn(
      "[DEPOSIT_EXCHANGE_RATE_ENV_WARNING]",
      {
        variable: name,
        value: rawValue,
        fallback,
      },
    );

    return fallback;
  }

  return Math.min(
    maximum,
    Math.trunc(parsedValue),
  );
}

function getRateCacheDurationSeconds(): number {
  return readPositiveIntegerEnvironmentVariable({
    name:
      "DEPOSIT_EXCHANGE_RATE_CACHE_SECONDS",

    fallback:
      DEFAULT_RATE_CACHE_SECONDS,

    maximum:
      MAXIMUM_RATE_CACHE_SECONDS,
  });
}

function getFallbackMaximumAgeSeconds(): number {
  return readPositiveIntegerEnvironmentVariable({
    name:
      "DEPOSIT_EXCHANGE_RATE_FALLBACK_MAX_AGE_SECONDS",

    fallback:
      DEFAULT_FALLBACK_MAX_AGE_SECONDS,

    maximum:
      MAXIMUM_FALLBACK_AGE_SECONDS,
  });
}

function decimalToNumber(
  value: Prisma.Decimal,
): number {
  const result =
    Number(value.toString());

  if (
    !Number.isFinite(result) ||
    result <= 0
  ) {
    throw new Error(
      "The stored EUR to USDT exchange rate is invalid.",
    );
  }

  return result;
}

function numberToDecimal(
  value: number,
): Prisma.Decimal {
  if (
    !Number.isFinite(value) ||
    value <= 0
  ) {
    throw new Error(
      "The live EUR to USDT exchange rate is invalid.",
    );
  }

  return new Prisma.Decimal(
    value.toFixed(12),
  );
}

function toDepositExchangeRate(
  rate: StoredExchangeRate,
): DepositExchangeRate {
  return {
    baseCurrency:
      "EUR",

    quoteCurrency:
      "USDT",

    rate:
      decimalToNumber(
        rate.rate,
      ),

    provider:
      rate.provider,

    effectiveAt:
      rate.effectiveAt,

    expiresAt:
      rate.expiresAt,
  };
}

function isRateExpired({
  rate,
  now,
}: {
  rate: {
    expiresAt: Date | null;
  };
  now: Date;
}): boolean {
  return Boolean(
    rate.expiresAt &&
      rate.expiresAt.getTime() <=
        now.getTime(),
  );
}

function isRateFresh({
  rate,
  now,
  maximumAgeSeconds,
}: {
  rate: {
    effectiveAt: Date;
    expiresAt: Date | null;
  };
  now: Date;
  maximumAgeSeconds: number;
}): boolean {
  if (
    isRateExpired({
      rate,
      now,
    })
  ) {
    return false;
  }

  const ageMilliseconds =
    now.getTime() -
    rate.effectiveAt.getTime();

  if (ageMilliseconds < 0) {
    return false;
  }

  return (
    ageMilliseconds <=
    maximumAgeSeconds * 1000
  );
}

function isFallbackRateUsable({
  rate,
  now,
}: {
  rate: {
    effectiveAt: Date;
  };
  now: Date;
}): boolean {
  const ageMilliseconds =
    now.getTime() -
    rate.effectiveAt.getTime();

  if (ageMilliseconds < 0) {
    return false;
  }

  return (
    ageMilliseconds <=
    getFallbackMaximumAgeSeconds() *
      1000
  );
}

async function getLatestStoredRateWithoutExpiryFilter(): Promise<StoredExchangeRate | null> {
  return prisma.exchangeRate.findFirst({
    where: {
      baseCurrency:
        "EUR",

      quoteCurrency:
        "USDT",

      effectiveAt: {
        lte:
          new Date(),
      },
    },

    orderBy: {
      effectiveAt:
        "desc",
    },

    select: {
      rate: true,
      provider: true,
      effectiveAt: true,
      expiresAt: true,
    },
  });
}

async function saveLiveExchangeRate({
  rate,
  provider,
  effectiveAt,
  expiresAt,
}: {
  rate: number;
  provider: string;
  effectiveAt: Date;
  expiresAt: Date;
}): Promise<DepositExchangeRate> {
  const normalizedProvider =
    provider
      .trim()
      .slice(0, 80);

  if (!normalizedProvider) {
    throw new Error(
      "The exchange-rate provider name is missing.",
    );
  }

  const createdRate =
    await prisma.exchangeRate.create({
      data: {
        baseCurrency:
          "EUR",

        quoteCurrency:
          "USDT",

        rate:
          numberToDecimal(
            rate,
          ),

        provider:
          normalizedProvider,

        effectiveAt,

        expiresAt,
      },

      select: {
        rate: true,
        provider: true,
        effectiveAt: true,
        expiresAt: true,
      },
    });

  return toDepositExchangeRate(
    createdRate,
  );
}

async function fetchAndStoreLiveRate(): Promise<DepositExchangeRate> {
  const liveRate =
    await fetchLiveEurUsdtRate({
      timeoutMs:
        10_000,

      maximumAttempts:
        2,
    });

  const effectiveAt =
    liveRate.fetchedAt;

  const expiresAt =
    new Date(
      effectiveAt.getTime() +
        getRateCacheDurationSeconds() *
          1000,
    );

  try {
    return await saveLiveExchangeRate({
      rate:
        liveRate.rate,

      provider:
        liveRate.provider,

      effectiveAt,

      expiresAt,
    });
  } catch (error: unknown) {
    /*
     * A failure to persist the provider result must not discard a valid
     * live rate. The current deposit can still use the returned value.
     *
     * The rate, provider and timestamp will still be copied into the
     * immutable deposit snapshot by the deposit service.
     */
    console.error(
      "[DEPOSIT_EXCHANGE_RATE_SAVE_ERROR]",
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

    return {
      baseCurrency:
        "EUR",

      quoteCurrency:
        "USDT",

      rate:
        liveRate.rate,

      provider:
        liveRate.provider,

      effectiveAt,

      expiresAt,
    };
  }
}

/**
 * Returns the current EUR -> USDT rate used when creating a crypto deposit.
 *
 * Priority:
 *
 * 1. Reuse a recent non-expired rate from PostgreSQL.
 * 2. Retrieve a live rate from the configured external provider.
 * 3. If the provider fails, temporarily use the latest stored rate,
 *    provided it is not older than the permitted fallback period.
 *
 * This function does not update a customer balance and does not modify
 * an existing deposit request.
 */
export async function getCurrentEurUsdtRate(): Promise<DepositExchangeRate> {
  const now =
    new Date();

  let activeStoredRate:
    StoredExchangeRate | null =
      null;

  try {
    activeStoredRate =
      await getLatestEurUsdtRate();
  } catch (error: unknown) {
    console.error(
      "[DEPOSIT_EXCHANGE_RATE_CACHE_READ_ERROR]",
      error instanceof Error
        ? {
            name:
              error.name,

            message:
              error.message,
          }
        : error,
    );
  }

  if (
    activeStoredRate &&
    isRateFresh({
      rate:
        activeStoredRate,

      now,

      maximumAgeSeconds:
        getRateCacheDurationSeconds(),
    })
  ) {
    return toDepositExchangeRate(
      activeStoredRate,
    );
  }

  try {
    return await fetchAndStoreLiveRate();
  } catch (error: unknown) {
    console.error(
      "[DEPOSIT_LIVE_EXCHANGE_RATE_ERROR]",
      error instanceof
        ExchangeRateProviderError
        ? {
            name:
              error.name,

            code:
              error.code,

            message:
              error.message,

            status:
              error.status,

            retryable:
              error.retryable,
          }
        : error instanceof Error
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

    let fallbackRate =
      activeStoredRate;

    if (!fallbackRate) {
      try {
        fallbackRate =
          await getLatestStoredRateWithoutExpiryFilter();
      } catch (
        fallbackReadError: unknown
      ) {
        console.error(
          "[DEPOSIT_EXCHANGE_RATE_FALLBACK_READ_ERROR]",
          fallbackReadError instanceof
            Error
            ? {
                name:
                  fallbackReadError.name,

                message:
                  fallbackReadError.message,
              }
            : fallbackReadError,
        );
      }
    }

    if (
      fallbackRate &&
      isFallbackRateUsable({
        rate:
          fallbackRate,

        now,
      })
    ) {
      console.warn(
        "[DEPOSIT_EXCHANGE_RATE_FALLBACK_USED]",
        {
          provider:
            fallbackRate.provider,

          effectiveAt:
            fallbackRate
              .effectiveAt
              .toISOString(),

          ageSeconds:
            Math.floor(
              (now.getTime() -
                fallbackRate
                  .effectiveAt
                  .getTime()) /
                1000,
            ),
        },
      );

      return toDepositExchangeRate(
        fallbackRate,
      );
    }

    throw new Error(
      "The live EUR to USDT exchange rate is currently unavailable. Please try again shortly.",
      {
        cause:
          error,
      },
    );
  }
}

export function assertExchangeRateUsable(
  rate: DepositExchangeRate,
): void {
  if (
    rate.baseCurrency !==
      "EUR" ||
    rate.quoteCurrency !==
      "USDT"
  ) {
    throw new Error(
      "The exchange rate currency pair is invalid.",
    );
  }

  if (
    !Number.isFinite(
      rate.rate,
    ) ||
    rate.rate <= 0
  ) {
    throw new Error(
      "The EUR to USDT exchange rate is invalid.",
    );
  }

  if (
    Number.isNaN(
      rate.effectiveAt.getTime(),
    )
  ) {
    throw new Error(
      "The EUR to USDT exchange rate effective date is invalid.",
    );
  }

  if (
    rate.effectiveAt.getTime() >
    Date.now() + 60_000
  ) {
    throw new Error(
      "The EUR to USDT exchange rate is not effective yet.",
    );
  }

  if (
    rate.expiresAt &&
    rate.expiresAt.getTime() <=
      Date.now()
  ) {
    throw new Error(
      "The EUR to USDT exchange rate has expired.",
    );
  }
}
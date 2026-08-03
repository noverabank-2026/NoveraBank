/**
 * External EUR/USDT exchange-rate provider.
 *
 * This module:
 * - runs only on the server;
 * - retrieves the current Tether price in EUR;
 * - converts the returned USDT -> EUR price into EUR -> USDT;
 * - never writes directly to the database;
 * - never exposes provider credentials to the browser.
 *
 * CoinGecko returns the EUR value of one USDT:
 *
 *   1 USDT = X EUR
 *
 * Novera deposits require the opposite rate:
 *
 *   1 EUR = 1 / X USDT
 */

const COINGECKO_PUBLIC_BASE_URL =
  "https://api.coingecko.com/api/v3";

const COINGECKO_PRO_BASE_URL =
  "https://pro-api.coingecko.com/api/v3";

const COINGECKO_ASSET_ID =
  "tether";

const COINGECKO_QUOTE_CURRENCY =
  "eur";

const DEFAULT_TIMEOUT_MS =
  10_000;

const DEFAULT_MAX_ATTEMPTS =
  2;

const MINIMUM_VALID_EUR_PER_USDT =
  0.5;

const MAXIMUM_VALID_EUR_PER_USDT =
  1.5;

export type ExchangeRateProviderName =
  | "COINGECKO_PUBLIC"
  | "COINGECKO_DEMO"
  | "COINGECKO_PRO";

export type LiveEurUsdtExchangeRate = {
  baseCurrency: "EUR";
  quoteCurrency: "USDT";

  /**
   * Number of USDT received for one EUR.
   *
   * Example:
   * 1 EUR = 1.087 USDT
   */
  rate: number;

  /**
   * EUR value of one USDT as returned by the provider.
   *
   * Example:
   * 1 USDT = 0.92 EUR
   */
  eurPerUsdt: number;

  provider: ExchangeRateProviderName;
  providerAssetId: "tether";

  fetchedAt: Date;
  providerUpdatedAt: Date | null;
};

export type FetchLiveEurUsdtRateOptions = {
  timeoutMs?: number;
  maximumAttempts?: number;
};

type CoinGeckoSimplePriceResponse = {
  tether?: {
    eur?: unknown;
    last_updated_at?: unknown;
  };
};

type CoinGeckoConfiguration = {
  baseUrl: string;
  provider: ExchangeRateProviderName;
  headers: Record<string, string>;
};

export class ExchangeRateProviderError extends Error {
  readonly code: string;
  readonly status: number;
  readonly retryable: boolean;

  constructor({
    code,
    message,
    status = 502,
    retryable = false,
    cause,
  }: {
    code: string;
    message: string;
    status?: number;
    retryable?: boolean;
    cause?: unknown;
  }) {
    super(message, {
      cause,
    });

    this.name =
      "ExchangeRateProviderError";

    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

function getCoinGeckoConfiguration(): CoinGeckoConfiguration {
  const proApiKey =
    process.env.COINGECKO_PRO_API_KEY?.trim();

  if (proApiKey) {
    return {
      baseUrl:
        COINGECKO_PRO_BASE_URL,

      provider:
        "COINGECKO_PRO",

      headers: {
        Accept:
          "application/json",

        "x-cg-pro-api-key":
          proApiKey,
      },
    };
  }

  const demoApiKey =
    process.env.COINGECKO_DEMO_API_KEY?.trim();

  if (demoApiKey) {
    return {
      baseUrl:
        COINGECKO_PUBLIC_BASE_URL,

      provider:
        "COINGECKO_DEMO",

      headers: {
        Accept:
          "application/json",

        "x-cg-demo-api-key":
          demoApiKey,
      },
    };
  }

  return {
    baseUrl:
      COINGECKO_PUBLIC_BASE_URL,

    provider:
      "COINGECKO_PUBLIC",

    headers: {
      Accept:
        "application/json",
    },
  };
}

function normalizePositiveInteger({
  value,
  fallback,
  minimum,
  maximum,
}: {
  value: number | undefined;
  fallback: number;
  minimum: number;
  maximum: number;
}): number {
  if (
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return fallback;
  }

  return Math.min(
    maximum,
    Math.max(
      minimum,
      Math.trunc(value),
    ),
  );
}

function parsePositiveNumber(
  value: unknown,
): number | null {
  if (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0
  ) {
    return value;
  }

  if (
    typeof value === "string"
  ) {
    const normalized =
      value
        .trim()
        .replace(",", ".");

    if (!normalized) {
      return null;
    }

    const parsed =
      Number(normalized);

    if (
      Number.isFinite(parsed) &&
      parsed > 0
    ) {
      return parsed;
    }
  }

  return null;
}

function parseProviderTimestamp(
  value: unknown,
): Date | null {
  const unixTimestamp =
    parsePositiveNumber(value);

  if (!unixTimestamp) {
    return null;
  }

  const date =
    new Date(
      unixTimestamp * 1000,
    );

  return Number.isNaN(
    date.getTime(),
  )
    ? null
    : date;
}

function buildCoinGeckoUrl(
  baseUrl: string,
): string {
  const url =
    new URL(
      `${baseUrl}/simple/price`,
    );

  url.searchParams.set(
    "ids",
    COINGECKO_ASSET_ID,
  );

  url.searchParams.set(
    "vs_currencies",
    COINGECKO_QUOTE_CURRENCY,
  );

  url.searchParams.set(
    "include_last_updated_at",
    "true",
  );

  return url.toString();
}

function isRetryableHttpStatus(
  status: number,
): boolean {
  return (
    status === 408 ||
    status === 425 ||
    status === 429 ||
    status >= 500
  );
}

function ensureReasonableStablecoinPrice(
  eurPerUsdt: number,
): void {
  if (
    eurPerUsdt <
      MINIMUM_VALID_EUR_PER_USDT ||
    eurPerUsdt >
      MAXIMUM_VALID_EUR_PER_USDT
  ) {
    throw new ExchangeRateProviderError({
      code:
        "SUSPICIOUS_PROVIDER_RATE",

      message:
        "The exchange-rate provider returned an unexpected USDT price.",

      status:
        502,

      retryable:
        false,
    });
  }
}

function calculateUsdtPerEur(
  eurPerUsdt: number,
): number {
  const rate =
    1 / eurPerUsdt;

  if (
    !Number.isFinite(rate) ||
    rate <= 0
  ) {
    throw new ExchangeRateProviderError({
      code:
        "INVALID_CONVERTED_RATE",

      message:
        "The EUR to USDT exchange rate could not be calculated.",

      status:
        502,

      retryable:
        false,
    });
  }

  /*
   * Keep sufficient precision for Prisma Decimal(30, 12).
   * The final customer USDT amount may be rounded separately
   * by the deposit calculation service.
   */
  return Number(
    rate.toFixed(12),
  );
}

async function wait(
  milliseconds: number,
): Promise<void> {
  await new Promise<void>(
    (resolve) => {
      setTimeout(
        resolve,
        milliseconds,
      );
    },
  );
}

async function fetchCoinGeckoRateOnce({
  timeoutMs,
}: {
  timeoutMs: number;
}): Promise<LiveEurUsdtExchangeRate> {
  const configuration =
    getCoinGeckoConfiguration();

  const controller =
    new AbortController();

  const timeout =
    setTimeout(() => {
      controller.abort();
    }, timeoutMs);

  try {
    const response =
      await fetch(
        buildCoinGeckoUrl(
          configuration.baseUrl,
        ),
        {
          method:
            "GET",

          headers:
            configuration.headers,

          signal:
            controller.signal,

          cache:
            "no-store",
        },
      );

    if (!response.ok) {
      const responseBody =
        await response
          .text()
          .catch(() => "");

      console.error(
        "[COINGECKO_RATE_HTTP_ERROR]",
        {
          provider:
            configuration.provider,

          status:
            response.status,

          statusText:
            response.statusText,

          response:
            responseBody.slice(
              0,
              500,
            ),
        },
      );

      throw new ExchangeRateProviderError({
        code:
          response.status === 429
            ? "PROVIDER_RATE_LIMITED"
            : "PROVIDER_HTTP_ERROR",

        message:
          response.status === 429
            ? "The exchange-rate provider is temporarily rate limited."
            : "The exchange-rate provider returned an unsuccessful response.",

        status:
          response.status === 429
            ? 503
            : 502,

        retryable:
          isRetryableHttpStatus(
            response.status,
          ),
      });
    }

    let payload:
      CoinGeckoSimplePriceResponse;

    try {
      payload =
        (await response.json()) as
          CoinGeckoSimplePriceResponse;
    } catch (error: unknown) {
      throw new ExchangeRateProviderError({
        code:
          "INVALID_PROVIDER_JSON",

        message:
          "The exchange-rate provider returned an invalid response.",

        status:
          502,

        retryable:
          true,

        cause:
          error,
      });
    }

    const eurPerUsdt =
      parsePositiveNumber(
        payload.tether?.eur,
      );

    if (!eurPerUsdt) {
      throw new ExchangeRateProviderError({
        code:
          "PROVIDER_RATE_MISSING",

        message:
          "The exchange-rate provider did not return a valid USDT price.",

        status:
          502,

        retryable:
          true,
      });
    }

    ensureReasonableStablecoinPrice(
      eurPerUsdt,
    );

    const rate =
      calculateUsdtPerEur(
        eurPerUsdt,
      );

    return {
      baseCurrency:
        "EUR",

      quoteCurrency:
        "USDT",

      rate,

      eurPerUsdt,

      provider:
        configuration.provider,

      providerAssetId:
        "tether",

      fetchedAt:
        new Date(),

      providerUpdatedAt:
        parseProviderTimestamp(
          payload.tether
            ?.last_updated_at,
        ),
    };
  } catch (error: unknown) {
    if (
      error instanceof
      ExchangeRateProviderError
    ) {
      throw error;
    }

    if (
      error instanceof Error &&
      error.name === "AbortError"
    ) {
      throw new ExchangeRateProviderError({
        code:
          "PROVIDER_TIMEOUT",

        message:
          "The exchange-rate provider did not respond in time.",

        status:
          504,

        retryable:
          true,

        cause:
          error,
      });
    }

    throw new ExchangeRateProviderError({
      code:
        "PROVIDER_REQUEST_FAILED",

      message:
        "The live EUR to USDT exchange rate could not be retrieved.",

      status:
        502,

      retryable:
        true,

      cause:
        error,
    });
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Retrieves a live EUR -> USDT exchange rate.
 *
 * The returned `rate` represents:
 *
 *   1 EUR = rate USDT
 *
 * This function does not modify ExchangeRate records.
 */
export async function fetchLiveEurUsdtRate(
  options: FetchLiveEurUsdtRateOptions = {},
): Promise<LiveEurUsdtExchangeRate> {
  const timeoutMs =
    normalizePositiveInteger({
      value:
        options.timeoutMs,

      fallback:
        DEFAULT_TIMEOUT_MS,

      minimum:
        1_000,

      maximum:
        30_000,
    });

  const maximumAttempts =
    normalizePositiveInteger({
      value:
        options.maximumAttempts,

      fallback:
        DEFAULT_MAX_ATTEMPTS,

      minimum:
        1,

      maximum:
        3,
    });

  let lastError:
    ExchangeRateProviderError | null =
      null;

  for (
    let attempt = 1;
    attempt <= maximumAttempts;
    attempt += 1
  ) {
    try {
      return await fetchCoinGeckoRateOnce({
        timeoutMs,
      });
    } catch (error: unknown) {
      const providerError =
        error instanceof
        ExchangeRateProviderError
          ? error
          : new ExchangeRateProviderError({
              code:
                "UNKNOWN_PROVIDER_ERROR",

              message:
                "The live EUR to USDT exchange rate could not be retrieved.",

              retryable:
                false,

              cause:
                error,
            });

      lastError =
        providerError;

      console.error(
        "[EUR_USDT_PROVIDER_ATTEMPT_ERROR]",
        {
          attempt,

          maximumAttempts,

          code:
            providerError.code,

          message:
            providerError.message,

          retryable:
            providerError.retryable,
        },
      );

      if (
        !providerError.retryable ||
        attempt >=
          maximumAttempts
      ) {
        throw providerError;
      }

      /*
       * Small bounded delay before one retry.
       * No uncontrolled retry loop is allowed during deposit creation.
       */
      await wait(
        attempt * 500,
      );
    }
  }

  throw (
    lastError ??
    new ExchangeRateProviderError({
      code:
        "PROVIDER_RATE_UNAVAILABLE",

      message:
        "The live EUR to USDT exchange rate is currently unavailable.",

      status:
        503,

      retryable:
        false,
    })
  );
}
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  calculateUsdtAmount,
} from "@/lib/deposits/crypto-usdt";
import {
  assertExchangeRateUsable,
  getCurrentEurUsdtRate,
} from "@/lib/deposits/exchange-rate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
  request: Request,
): Promise<Response> {
  try {
    await requireKycUser();

    const url = new URL(request.url);
    const rawAmount =
      url.searchParams
        .get("amount")
        ?.trim();

    const rate =
      await getCurrentEurUsdtRate();

    assertExchangeRateUsable(rate);

    const exchangeRate = {
      baseCurrency:
        rate.baseCurrency,
      quoteCurrency:
        rate.quoteCurrency,
      rate: rate.rate,
      provider: rate.provider,
      effectiveAt:
        rate.effectiveAt.toISOString(),
      expiresAt:
        rate.expiresAt?.toISOString() ??
        null,
    };

    if (!rawAmount) {
      return createKycJsonResponse({
        success: true,
        exchangeRate,
      });
    }

    const amountEur =
      Number(rawAmount.replace(",", "."));

    if (
      !Number.isFinite(amountEur) ||
      amountEur <= 0
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_AMOUNT",
          message:
            "The EUR amount must be greater than zero.",
        },
        422,
      );
    }

    const amountUsdt =
      calculateUsdtAmount({
        amountEur,
        exchangeRate: rate.rate,
      });

    return createKycJsonResponse({
      success: true,
      exchangeRate,
      conversion: {
        amountEur,
        currency: "EUR",
        exchangeRate: rate.rate,
        amountUsdt,
        asset: "USDT",
        network: "TRC20",
        provider: rate.provider,
        effectiveAt:
          rate.effectiveAt.toISOString(),
      },
    });
  } catch (error: unknown) {
    console.error(
      "[DEPOSIT_EXCHANGE_RATE_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

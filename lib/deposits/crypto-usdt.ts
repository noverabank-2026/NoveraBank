import {
  DEFAULT_CRYPTO_PROCESSING_MESSAGE,
  DEFAULT_CRYPTO_WARNING,
} from "@/lib/deposits/constants";
import {
  DepositMethod,
} from "@/lib/deposits/enums";
import type {
  CryptoInstructionSnapshot,
  CryptoUsdtConfiguration,
} from "@/lib/deposits/types";

export function calculateUsdtAmount({
  amountEur,
  exchangeRate,
}: {
  amountEur: number;
  exchangeRate: number;
}): number {
  if (
    !Number.isFinite(amountEur) ||
    amountEur <= 0
  ) {
    throw new Error(
      "The EUR deposit amount is invalid.",
    );
  }

  if (
    !Number.isFinite(exchangeRate) ||
    exchangeRate <= 0
  ) {
    throw new Error(
      "The EUR to USDT exchange rate is invalid.",
    );
  }

  return (
    Math.round(
      amountEur *
        exchangeRate *
        1_000_000,
    ) / 1_000_000
  );
}

export function createCryptoUsdtSnapshot({
  configuration,
  amountEur,
  exchangeRate,
  exchangeRateProvider,
  exchangeRateEffectiveAt,
}: {
  configuration: CryptoUsdtConfiguration;
  amountEur: number;
  exchangeRate: number;
  exchangeRateProvider: string;
  exchangeRateEffectiveAt: Date;
}): CryptoInstructionSnapshot {
  const walletAddress =
    configuration.walletAddress.trim();

  if (!walletAddress) {
    throw new Error(
      "The active crypto deposit configuration does not contain a wallet address.",
    );
  }

  return {
    method:
      DepositMethod.CRYPTO_USDT_TRC20,
    asset: "USDT",
    network: "TRC20",
    walletAddress,
    amountUsdt:
      calculateUsdtAmount({
        amountEur,
        exchangeRate,
      }),
    exchangeRate,
    exchangeRateProvider:
      exchangeRateProvider.trim() ||
      "DATABASE",
    exchangeRateEffectiveAt:
      exchangeRateEffectiveAt.toISOString(),
    confirmationTime:
      configuration.confirmationTime.trim(),
    instructions:
      configuration.instructions.trim() ||
      DEFAULT_CRYPTO_PROCESSING_MESSAGE,
    warning:
      configuration.warning.trim() ||
      DEFAULT_CRYPTO_WARNING,
    minimumAmount:
      configuration.minimumAmount,
    maximumAmount:
      configuration.maximumAmount,
  };
}

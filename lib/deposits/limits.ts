import {
  Prisma,
} from "@prisma/client";

export type DepositLimits = {
  minimumAmount: number;
  maximumAmount: number;
  currency: "EUR";
};

function decimalToNumber(
  value: Prisma.Decimal | null,
  fallback: number,
): number {
  if (value === null) {
    return fallback;
  }

  const result = Number(
    value.toString(),
  );

  return Number.isFinite(result)
    ? result
    : fallback;
}

export function resolveDepositLimits({
  minimumAmount,
  maximumAmount,
}: {
  minimumAmount: Prisma.Decimal | null;
  maximumAmount: Prisma.Decimal | null;
}): DepositLimits {
  const minimum =
    decimalToNumber(
      minimumAmount,
      10,
    );

  const maximum =
    decimalToNumber(
      maximumAmount,
      10_000,
    );

  if (
    minimum <= 0 ||
    maximum <= 0 ||
    maximum < minimum
  ) {
    throw new Error(
      "The configured deposit limits are invalid.",
    );
  }

  return {
    minimumAmount: minimum,
    maximumAmount: maximum,
    currency: "EUR",
  };
}

export function assertDepositAmountAllowed({
  amount,
  limits,
}: {
  amount: number;
  limits: DepositLimits;
}): void {
  if (
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    throw new Error(
      "The deposit amount is invalid.",
    );
  }

  if (amount < limits.minimumAmount) {
    throw new Error(
      `The minimum deposit amount is ${limits.minimumAmount.toFixed(
        2,
      )} EUR.`,
    );
  }

  if (amount > limits.maximumAmount) {
    throw new Error(
      `The maximum deposit amount is ${limits.maximumAmount.toFixed(
        2,
      )} EUR.`,
    );
  }
}

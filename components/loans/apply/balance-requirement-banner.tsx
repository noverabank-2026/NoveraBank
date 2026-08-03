import {
  Info,
  ShieldCheck,
} from "lucide-react";

type BalanceRequirementBannerProps = {
  requestedAmount?: number | null;
  currency?: string;
  rate?: number;
  message?: string;
};

const DEFAULT_BALANCE_REQUIREMENT_RATE = 0.1;

function normalizeRequestedAmount(
  value: number | null | undefined,
): number | null {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value) ||
    value <= 0
  ) {
    return null;
  }

  return value;
}

function normalizeRequirementRate(
  value: number | undefined,
): number {
  if (
    value === undefined ||
    !Number.isFinite(value) ||
    value <= 0 ||
    value > 1
  ) {
    return DEFAULT_BALANCE_REQUIREMENT_RATE;
  }

  /*
   * The configured value may be stored as 10
   * to represent 10%, or as 0.1.
   */
  if (value > 1) {
    return value / 100;
  }

  return value;
}

function formatMoney(
  amount: number,
  currency: string,
): string {
  const normalizedCurrency =
    currency.trim().toUpperCase() || "EUR";

  try {
    return new Intl.NumberFormat(
      "en-US",
      {
        style: "currency",
        currency: normalizedCurrency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      },
    ).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${normalizedCurrency}`;
  }
}

export default function BalanceRequirementBanner({
  requestedAmount = null,
  currency = "EUR",
  rate = DEFAULT_BALANCE_REQUIREMENT_RATE,
  message,
}: BalanceRequirementBannerProps) {
  const normalizedAmount =
    normalizeRequestedAmount(
      requestedAmount,
    );

  const normalizedRate =
    normalizeRequirementRate(rate);

  const requiredBalance =
    normalizedAmount !== null
      ? normalizedAmount *
        normalizedRate
      : null;

  const percentage =
    normalizedRate * 100;

  const displayedMessage =
    message?.trim() ||
    `Before an approved loan can be released, your Novera account may need to contain at least ${percentage.toFixed(
      0,
    )}% of the requested loan amount.`;

  return (
    <aside className="rounded-[24px] border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <Info
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-black text-amber-900">
            Important Information
          </h3>

          <p className="mt-1 text-sm leading-6 text-amber-800">
            {displayedMessage}
          </p>

          {requiredBalance !== null ? (
            <div className="mt-3 rounded-2xl bg-white/75 px-3 py-3">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="size-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />

                <p className="text-xs font-semibold text-amber-800">
                  Indicative minimum balance
                </p>
              </div>

              <p className="mt-1 text-base font-black text-amber-950">
                {formatMoney(
                  requiredBalance,
                  currency,
                )}
              </p>
            </div>
          ) : null}

          <p className="mt-3 text-xs leading-5 text-amber-700">
            This information is provided for guidance only and does not prevent you from submitting your application.
          </p>
        </div>
      </div>
    </aside>
  );
}
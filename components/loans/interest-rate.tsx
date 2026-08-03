import {
  BadgePercent,
  Info,
} from "lucide-react";

type InterestRateProps = {
  annualInterestRate: number;
  annualPercentageRate?: number | null;
  label?: string;
  compact?: boolean;
};

function normalizeRate(
  value: number | null | undefined,
): number | null {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return null;
  }

  return Math.max(0, value);
}

function formatRate(
  value: number | null,
): string {
  return value === null
    ? "Not available"
    : `${value.toFixed(2)}%`;
}

export default function InterestRate({
  annualInterestRate,
  annualPercentageRate = null,
  label = "Interest rate",
  compact = false,
}: InterestRateProps) {
  const normalizedInterestRate =
    normalizeRate(annualInterestRate);

  const normalizedApr =
    normalizeRate(annualPercentageRate);

  return (
    <section
      aria-labelledby="loan-interest-rate-title"
      className={[
        "rounded-[24px] border border-slate-200 bg-white shadow-sm",
        compact ? "p-4" : "p-5",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <BadgePercent
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <p
            id="loan-interest-rate-title"
            className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500"
          >
            {label}
          </p>

          <p
            className={[
              "mt-2 font-black tracking-tight text-slate-950",
              compact
                ? "text-2xl"
                : "text-3xl",
            ].join(" ")}
          >
            {formatRate(
              normalizedInterestRate,
            )}
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Annual nominal interest rate
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Annual Percentage Rate
            </p>

            <p className="mt-1 text-base font-black text-slate-950">
              {formatRate(normalizedApr)}
            </p>
          </div>

          <Info
            className="size-5 shrink-0 text-slate-400"
            aria-hidden="true"
          />
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-500">
          APR is displayed only when it is available on the loan record.
        </p>
      </div>
    </section>
  );
}

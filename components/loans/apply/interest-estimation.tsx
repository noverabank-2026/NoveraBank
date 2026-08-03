import {
  BadgePercent,
  Info,
} from "lucide-react";

type InterestEstimationProps = {
  annualInterestRate: number;
  totalInterest: number;
  currency: string;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export default function InterestEstimation({
  annualInterestRate,
  totalInterest,
  currency,
}: InterestEstimationProps) {
  return (
    <section
      aria-labelledby="interest-estimation-title"
      className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm"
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
            id="interest-estimation-title"
            className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500"
          >
            Interest estimate
          </p>

          <p className="mt-2 text-2xl font-black text-slate-950">
            {annualInterestRate.toFixed(2)}%
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Indicative annual interest rate
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-slate-50 p-4">
        <p className="text-xs font-semibold text-slate-500">
          Estimated total interest
        </p>

        <p className="mt-1 text-base font-black text-slate-950">
          {formatMoney(
            totalInterest,
            currency,
          )}
        </p>
      </div>

      <div className="mt-4 flex items-start gap-2 text-slate-500">
        <Info
          className="mt-0.5 size-4 shrink-0"
          aria-hidden="true"
        />

        <p className="text-xs leading-5">
          Final rates and repayment amounts may change after application review.
        </p>
      </div>
    </section>
  );
}

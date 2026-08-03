import {
  Banknote,
  CalendarDays,
  ChartNoAxesCombined,
  Percent,
  ShieldCheck,
} from "lucide-react";

import type {
  LoanQuote,
} from "@/types/loan-quote";

type CalculatorResultProps = {
  quote: LoanQuote;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(amount);
}

function getAffordabilityLabel(
  level: LoanQuote["affordability"]["level"],
): string {
  switch (level) {
    case "STRONG":
      return "Strong";
    case "MODERATE":
      return "Moderate";
    case "LIMITED":
      return "Limited";
  }
}

export default function CalculatorResult({
  quote,
}: CalculatorResultProps) {
  const items = [
    {
      label: "Estimated monthly payment",
      value: formatMoney(
        quote.monthlyPayment,
        quote.currency,
      ),
      icon: CalendarDays,
    },
    {
      label: "Indicative annual rate",
      value: `${quote.annualInterestRate.toFixed(
        2,
      )}%`,
      icon: Percent,
    },
    {
      label: "Estimated total interest",
      value: formatMoney(
        quote.totalInterest,
        quote.currency,
      ),
      icon: ChartNoAxesCombined,
    },
    {
      label: "Estimated total repayment",
      value: formatMoney(
        quote.totalRepayment,
        quote.currency,
      ),
      icon: Banknote,
    },
  ];

  return (
    <section
      aria-labelledby="loan-calculator-result-title"
      className="overflow-hidden rounded-[28px] border border-violet-100 bg-white shadow-xl shadow-violet-100/60"
    >
      <div className="bg-gradient-to-br from-violet-700 via-indigo-700 to-slate-950 p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">
          Indicative result
        </p>

        <h2
          id="loan-calculator-result-title"
          className="mt-2 text-2xl font-black"
        >
          {formatMoney(
            quote.monthlyPayment,
            quote.currency,
          )}
        </h2>

        <p className="mt-1 text-sm text-white/70">
          Estimated monthly payment for{" "}
          {quote.termMonths} months
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Icon
                  className="size-5"
                  aria-hidden="true"
                />
              </span>

              <p className="mt-3 text-xs font-semibold text-slate-500">
                {item.label}
              </p>

              <p className="mt-1 text-base font-black text-slate-950">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mx-5 mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 size-5 shrink-0 text-amber-700"
            aria-hidden="true"
          />

          <div>
            <p className="text-sm font-bold text-amber-900">
              Informational balance requirement
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              To access approved loan funds,
              your Novera account may need to
              hold at least{" "}
              <strong>
                {formatMoney(
                  quote.balanceRequirement,
                  quote.currency,
                )}
              </strong>
              .
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Affordability indication
            </p>

            <p className="mt-1 font-black text-slate-950">
              {getAffordabilityLabel(
                quote.affordability.level,
              )}
            </p>
          </div>

          <span className="rounded-full bg-violet-50 px-3 py-1.5 text-sm font-black text-violet-700">
            {
              quote.affordability
                .affordabilityScore
            }
            /100
          </span>
        </div>
      </div>
    </section>
  );
}

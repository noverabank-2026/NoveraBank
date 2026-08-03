import {
  BadgeCheck,
  CircleAlert,
  Gauge,
} from "lucide-react";

import type {
  LoanAffordabilityView,
} from "@/types/loan-quote";

type AffordabilityCardProps = {
  affordability: LoanAffordabilityView;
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

function getLevelPresentation(
  level: LoanAffordabilityView["level"],
) {
  switch (level) {
    case "STRONG":
      return {
        label: "Strong affordability",
        icon: BadgeCheck,
        wrapper:
          "border-emerald-200 bg-emerald-50",
        iconClass:
          "bg-emerald-100 text-emerald-700",
        titleClass:
          "text-emerald-900",
        textClass:
          "text-emerald-700",
      };

    case "MODERATE":
      return {
        label: "Moderate affordability",
        icon: Gauge,
        wrapper:
          "border-amber-200 bg-amber-50",
        iconClass:
          "bg-amber-100 text-amber-700",
        titleClass:
          "text-amber-900",
        textClass:
          "text-amber-700",
      };

    case "LIMITED":
    default:
      return {
        label: "Limited affordability",
        icon: CircleAlert,
        wrapper:
          "border-red-200 bg-red-50",
        iconClass:
          "bg-red-100 text-red-700",
        titleClass:
          "text-red-900",
        textClass:
          "text-red-700",
      };
  }
}

export default function AffordabilityCard({
  affordability,
  currency,
}: AffordabilityCardProps) {
  const presentation =
    getLevelPresentation(
      affordability.level,
    );

  const Icon = presentation.icon;

  return (
    <section
      aria-labelledby="affordability-title"
      className={[
        "rounded-[24px] border p-5",
        presentation.wrapper,
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <span
          className={[
            "inline-flex size-11 shrink-0 items-center justify-center rounded-2xl",
            presentation.iconClass,
          ].join(" ")}
        >
          <Icon
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <p
            id="affordability-title"
            className={[
              "text-base font-black",
              presentation.titleClass,
            ].join(" ")}
          >
            {presentation.label}
          </p>

          <p
            className={[
              "mt-1 text-sm leading-6",
              presentation.textClass,
            ].join(" ")}
          >
            This is an indicative assessment based on the income and expenses provided.
          </p>
        </div>

        <span
          className={[
            "rounded-full bg-white/70 px-3 py-1.5 text-sm font-black",
            presentation.titleClass,
          ].join(" ")}
        >
          {affordability.affordabilityScore}/100
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/70 p-3">
          <p className="text-xs font-semibold text-slate-500">
            Disposable income
          </p>

          <p className="mt-1 text-sm font-black text-slate-950">
            {formatMoney(
              affordability.disposableIncome,
              currency,
            )}
          </p>
        </div>

        <div className="rounded-2xl bg-white/70 p-3">
          <p className="text-xs font-semibold text-slate-500">
            Debt-to-income
          </p>

          <p className="mt-1 text-sm font-black text-slate-950">
            {affordability.debtToIncomeRatio.toFixed(
              2,
            )}
            %
          </p>
        </div>

        <div className="rounded-2xl bg-white/70 p-3">
          <p className="text-xs font-semibold text-slate-500">
            Payment-to-income
          </p>

          <p className="mt-1 text-sm font-black text-slate-950">
            {affordability.paymentToIncomeRatio.toFixed(
              2,
            )}
            %
          </p>
        </div>

        <div className="rounded-2xl bg-white/70 p-3">
          <p className="text-xs font-semibold text-slate-500">
            Indicative result
          </p>

          <p className="mt-1 text-sm font-black text-slate-950">
            {affordability.affordable
              ? "Affordable"
              : "Review needed"}
          </p>
        </div>
      </div>
    </section>
  );
}

import { ArrowDownLeft, ArrowUpRight, TrendingUp } from "lucide-react";
import type { AccountOverviewMetric, AccountOverviewMetricKind } from "@/lib/accounts/types";

type AccountOverviewItemProps = Readonly<{ item: AccountOverviewMetric }>;

const ICONS: Record<AccountOverviewMetricKind, typeof TrendingUp> = {
  INFLOW: ArrowDownLeft,
  OUTFLOW: ArrowUpRight,
  NET: TrendingUp,
};

const VALUE_CLASSES: Record<AccountOverviewMetricKind, string> = {
  INFLOW: "text-emerald-600",
  OUTFLOW: "text-rose-600",
  NET: "text-blue-600",
};

export default function AccountOverviewItem({ item }: AccountOverviewItemProps) {
  const Icon = ICONS[item.kind];

  return (
    <article className="px-4 py-5">
      <div className="flex size-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        <Icon className="size-4" aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm font-medium text-slate-600">{item.label}</p>
      <p className={`mt-1 text-xl font-bold ${VALUE_CLASSES[item.kind]}`}>{item.formattedAmount}</p>
      {item.comparisonLabel ? <p className="mt-1 text-xs font-medium text-slate-500">{item.comparisonLabel}</p> : null}
    </article>
  );
}

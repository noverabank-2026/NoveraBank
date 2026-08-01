import {
  ChartNoAxesCombined,
  CircleDollarSign,
  CreditCard,
  PieChart,
} from "lucide-react";

import CardOverviewItem from "@/components/cards/card-overview-item";

export type CardOverviewData = {
  formattedTotalBalance: string;
  formattedTotalLimit: string;
  formattedSpentThisMonth: string;
  formattedAvailableAmount: string;
};

type CardOverviewProps = Readonly<{
  overview: CardOverviewData;
}>;

export default function CardOverview({
  overview,
}: CardOverviewProps) {
  const items = [
    {
      label: "Total Balance",
      value:
        overview.formattedTotalBalance,
      icon: CreditCard,
      iconClassName:
        "text-violet-600",
      backgroundClassName:
        "bg-violet-50",
    },
    {
      label: "Total Limit",
      value:
        overview.formattedTotalLimit,
      icon: ChartNoAxesCombined,
      iconClassName:
        "text-blue-600",
      backgroundClassName:
        "bg-blue-50",
    },
    {
      label: "Spent This Month",
      value:
        overview.formattedSpentThisMonth,
      icon: CircleDollarSign,
      iconClassName:
        "text-emerald-600",
      backgroundClassName:
        "bg-emerald-50",
    },
    {
      label: "Available",
      value:
        overview.formattedAvailableAmount,
      icon: PieChart,
      iconClassName:
        "text-orange-600",
      backgroundClassName:
        "bg-orange-50",
    },
  ] as const;

  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
      <h2 className="text-lg font-bold text-slate-950">
        Card Overview
      </h2>

      <div className="mt-5 grid grid-cols-4 gap-3">
        {items.map((item) => (
          <CardOverviewItem
            key={item.label}
            {...item}
          />
        ))}
      </div>
    </section>
  );
}

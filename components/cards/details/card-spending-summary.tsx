import {
  ArrowDownRight,
  Gauge,
  Wallet,
} from "lucide-react";

type CardSpendingSummaryProps = Readonly<{
  formattedSpentThisMonth: string;
  formattedMonthlyLimit: string;
  formattedAvailableLimit: string;
}>;

function SummaryItem({
  label,
  value,
  icon: Icon,
}: Readonly<{
  label: string;
  value: string;
  icon: typeof Wallet;
}>) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <span className="flex size-10 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
        <Icon
          className="size-5"
          aria-hidden="true"
        />
      </span>

      <p className="mt-4 text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-base font-bold text-slate-950">
        {value}
      </p>
    </div>
  );
}

export default function CardSpendingSummary({
  formattedSpentThisMonth,
  formattedMonthlyLimit,
  formattedAvailableLimit,
}: CardSpendingSummaryProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-slate-950">
        Spending summary
      </h2>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <SummaryItem
          label="Spent this month"
          value={formattedSpentThisMonth}
          icon={ArrowDownRight}
        />
        <SummaryItem
          label="Monthly limit"
          value={formattedMonthlyLimit}
          icon={Gauge}
        />
        <SummaryItem
          label="Available"
          value={formattedAvailableLimit}
          icon={Wallet}
        />
      </div>
    </section>
  );
}

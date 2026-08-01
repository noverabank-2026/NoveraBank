import AccountOverviewItem from "@/components/accounts/account-overview-item";
import AccountsPeriodSelector from "@/components/accounts/accounts-period-selector";
import type { AccountOverviewData, AccountsPeriod } from "@/lib/accounts/types";

type AccountOverviewProps = Readonly<{
  overview: AccountOverviewData;
  period: AccountsPeriod;
}>;

export default function AccountOverview({ overview, period }: AccountOverviewProps) {
  return (
    <section className="px-5 pt-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[20px] font-bold tracking-tight text-slate-950">Account Overview</h2>
        <AccountsPeriodSelector initialPeriod={period} />
      </div>
      <div className="mt-4 grid grid-cols-1 divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {overview.metrics.map((item) => <AccountOverviewItem key={item.kind} item={item} />)}
      </div>
    </section>
  );
}

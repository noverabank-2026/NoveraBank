import AccountOverview from "@/components/accounts/account-overview";
import AccountShortcuts from "@/components/accounts/account-shortcuts";
import AccountsBalanceCard from "@/components/accounts/accounts-balance-card";
import AccountsPageHeading from "@/components/accounts/accounts-page-heading";
import AccountsQuickActions from "@/components/accounts/accounts-quick-actions";
import AccountsRecentTransactions from "@/components/accounts/accounts-recent-transactions";
import AccountsSection from "@/components/accounts/accounts-section";
import type { AccountsPageData } from "@/lib/accounts/types";

type AccountsContentProps = Readonly<{ data: AccountsPageData }>;

export default function AccountsContent({ data }: AccountsContentProps) {
  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-[radial-gradient(circle_at_top_right,_rgba(79,70,229,0.28),_transparent_36%),linear-gradient(180deg,#020617_0%,#071228_100%)] pb-8">
        <AccountsPageHeading />
        <div className="mt-5 grid gap-4 px-5 md:grid-cols-[1.3fr_.7fr]">
          <AccountsBalanceCard totals={data.totals} />
          <AccountShortcuts items={data.shortcuts} />
        </div>
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white pb-8 pt-2">
        <AccountsSection accounts={data.accounts} />
        <AccountsQuickActions items={data.quickActions} />
        <AccountOverview overview={data.overview} period={data.period} />
        <AccountsRecentTransactions transactions={data.transactions} />
      </section>
    </main>
  );
}

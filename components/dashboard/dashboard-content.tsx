import AccountsSection from "@/components/dashboard/accounts-section";
import BalanceCard from "@/components/dashboard/balance-card";
import CardsBanner from "@/components/dashboard/cards-banner";
import GreetingSection from "@/components/dashboard/greeting-section";
import LoanHistoryList from "@/components/dashboard/loan-history-list";
import QuickActions from "@/components/dashboard/quick-actions";
import RecentTransactions from "@/components/dashboard/recent-transactions";
import ServicesGrid from "@/components/dashboard/services-grid";
import type { DashboardData } from "@/lib/dashboard/types";

type DashboardContentProps = Readonly<{
  data: DashboardData;
}>;

export default function DashboardContent({
  data,
}: DashboardContentProps) {
  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-[radial-gradient(circle_at_top_right,_rgba(79,70,229,0.28),_transparent_36%),linear-gradient(180deg,#020617_0%,#071228_100%)] pb-6">
        <GreetingSection
          fullName={data.user.fullName}
        />

        <BalanceCard
          totals={data.totals}
          primaryAccount={data.primaryAccount}
        />

        <QuickActions />
      </section>

      <section className="-mt-2 rounded-t-[30px] bg-white pb-8 pt-2">
        <ServicesGrid />

        <AccountsSection
          accounts={data.accounts}
        />

        <RecentTransactions
          transactions={data.transactions}
        />

        <div className="px-4 pt-6">
          <LoanHistoryList
            limit={5}
            historyHref="/loans/history"
          />
        </div>

        <CardsBanner />
      </section>
    </main>
  );
}
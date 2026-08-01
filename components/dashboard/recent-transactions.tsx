import { ReceiptText } from "lucide-react";

import DashboardEmptyState from "@/components/dashboard/dashboard-empty-state";
import SectionHeader from "@/components/dashboard/section-header";
import TransactionListItem from "@/components/dashboard/transaction-list-item";
import { DASHBOARD_ROUTES } from "@/lib/dashboard/constants";
import type { DashboardTransaction } from "@/lib/dashboard/types";

type RecentTransactionsProps = {
  transactions: DashboardTransaction[];
};

export default function RecentTransactions({
  transactions,
}: RecentTransactionsProps) {
  return (
    <section className="px-5 pt-6">
      <SectionHeader
        title="Recent Transactions"
        actionLabel="See All"
        actionHref={DASHBOARD_ROUTES.transactions}
      />

      <div className="mt-3 divide-y divide-slate-100">
        {transactions.length > 0 ? (
          transactions.map((transaction) => (
            <TransactionListItem
              key={transaction.id}
              transaction={transaction}
            />
          ))
        ) : (
          <DashboardEmptyState
            title="No transactions yet"
            description="Your latest banking activity will appear here."
            icon={ReceiptText}
          />
        )}
      </div>
    </section>
  );
}

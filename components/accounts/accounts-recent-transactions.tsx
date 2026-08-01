import { ReceiptText } from "lucide-react";
import Link from "next/link";
import AccountsEmptyState from "@/components/accounts/accounts-empty-state";
import AccountsTransactionItem from "@/components/accounts/accounts-transaction-item";
import type { AccountTransaction } from "@/lib/accounts/types";

type AccountsRecentTransactionsProps = Readonly<{ transactions: AccountTransaction[] }>;

export default function AccountsRecentTransactions({ transactions }: AccountsRecentTransactionsProps) {
  return (
    <section className="px-5 pb-8 pt-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[20px] font-bold tracking-tight text-slate-950">Recent Transactions</h2>
        <Link href="/transactions" className="rounded-lg px-2 py-1 text-sm font-semibold text-violet-600 transition hover:bg-violet-50">
          View All
        </Link>
      </div>
      <div className="mt-3 divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white px-4">
        {transactions.length > 0 ? (
          transactions.map((transaction) => <AccountsTransactionItem key={transaction.id} transaction={transaction} />)
        ) : (
          <div className="py-4">
            <AccountsEmptyState title="No transactions yet" description="Your account activity will appear here." icon={ReceiptText} />
          </div>
        )}
      </div>
    </section>
  );
}

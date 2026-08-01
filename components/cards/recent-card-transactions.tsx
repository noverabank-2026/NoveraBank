import Link from "next/link";

import CardTransactionItem, {
  type CardTransactionListItem,
} from "@/components/cards/card-transaction-item";

type RecentCardTransactionsProps = Readonly<{
  transactions: CardTransactionListItem[];
}>;

export default function RecentCardTransactions({
  transactions,
}: RecentCardTransactionsProps) {
  if (transactions.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-950">
          Recent Transactions
        </h2>

        <Link
          href="/cards/transactions"
          className="text-sm font-bold text-violet-600"
        >
          View All
        </Link>
      </div>

      <div className="mt-3 divide-y divide-slate-100">
        {transactions.map(
          (transaction) => (
            <CardTransactionItem
              key={transaction.id}
              transaction={transaction}
            />
          ),
        )}
      </div>
    </section>
  );
}

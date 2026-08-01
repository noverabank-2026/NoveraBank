import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
} from "lucide-react";
import Link from "next/link";

export type CardDetailsTransaction = {
  id: string;
  merchantName: string;
  formattedDate: string;
  formattedAmount: string;
  direction: "CREDIT" | "DEBIT";
  status: string;
};

type CardTransactionListProps = Readonly<{
  cardId: string;
  transactions: CardDetailsTransaction[];
}>;

export default function CardTransactionList({
  cardId,
  transactions,
}: CardTransactionListProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-slate-950">
          Recent transactions
        </h2>

        <Link
          href={`/cards/${encodeURIComponent(
            cardId,
          )}/transactions`}
          className="text-sm font-bold text-violet-600"
        >
          View all
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-8 text-center">
          <CreditCard
            className="mx-auto size-7 text-slate-300"
            aria-hidden="true"
          />

          <p className="mt-3 text-sm font-semibold text-slate-600">
            No card transactions yet
          </p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-slate-100">
          {transactions.map((transaction) => {
            const incoming =
              transaction.direction === "CREDIT";

            return (
              <article
                key={transaction.id}
                className="flex items-center gap-4 py-4"
              >
                <span
                  className={[
                    "flex size-11 shrink-0 items-center justify-center rounded-full",
                    incoming
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-rose-50 text-rose-600",
                  ].join(" ")}
                >
                  {incoming ? (
                    <ArrowDownLeft
                      className="size-5"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowUpRight
                      className="size-5"
                      aria-hidden="true"
                    />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-950">
                    {transaction.merchantName}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {transaction.formattedDate}
                  </p>
                </div>

                <div className="text-right">
                  <p
                    className={[
                      "text-sm font-bold",
                      incoming
                        ? "text-emerald-600"
                        : "text-slate-950",
                    ].join(" ")}
                  >
                    {transaction.formattedAmount}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {transaction.status}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

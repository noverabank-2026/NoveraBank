import {
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";

export type CardTransactionListItem = {
  id: string;
  merchantName: string;
  formattedDate: string;
  formattedAmount: string;
  direction: "CREDIT" | "DEBIT";
  status: string;
};

type CardTransactionItemProps = Readonly<{
  transaction: CardTransactionListItem;
}>;

export default function CardTransactionItem({
  transaction,
}: CardTransactionItemProps) {
  const incoming =
    transaction.direction === "CREDIT";

  return (
    <article className="flex items-center gap-4 py-4">
      <span
        className={[
          "flex size-11 shrink-0 items-center justify-center rounded-full",
          incoming
            ? "bg-emerald-50 text-emerald-600"
            : "bg-slate-100 text-slate-700",
        ].join(" ")}
      >
        {incoming ? (
          <ArrowDownLeft
            className="size-5"
            aria-hidden="true"
          />
        ) : transaction.merchantName ? (
          <ShoppingBag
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
}

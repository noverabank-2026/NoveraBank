import { ArrowDownLeft, ArrowUpRight, RefreshCw } from "lucide-react";
import type { AccountTransaction } from "@/lib/accounts/types";

type AccountsTransactionItemProps = Readonly<{ transaction: AccountTransaction }>;

export default function AccountsTransactionItem({ transaction }: AccountsTransactionItemProps) {
  const Icon =
    transaction.direction === "INCOMING"
      ? ArrowDownLeft
      : transaction.direction === "OUTGOING"
        ? ArrowUpRight
        : RefreshCw;

  return (
    <article className="flex items-center gap-3 py-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold text-slate-950">{transaction.label}</p>
        <p className="mt-0.5 truncate text-xs text-slate-500">{transaction.formattedDate}</p>
      </div>
      <div className="text-right">
        <p className={`text-[15px] font-bold ${transaction.direction === "INCOMING" ? "text-emerald-600" : "text-slate-950"}`}>
          {transaction.formattedAmount}
        </p>
        <p className="mt-0.5 max-w-[140px] truncate text-xs text-slate-500">{transaction.accountDisplayName}</p>
      </div>
    </article>
  );
}

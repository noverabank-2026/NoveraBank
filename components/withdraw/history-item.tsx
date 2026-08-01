import { ArrowUpRight, Clock3 } from "lucide-react";

import type { WithdrawalHistoryRecord } from "@/types/withdrawal-history";

function money(value: string, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(Number(value) || 0);
}

export default function HistoryItem({
  item,
}: {
  item: WithdrawalHistoryRecord;
}) {
  const pending =
    item.status === "PENDING" || item.status === "PROCESSING";

  return (
    <article className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
        {pending ? (
          <Clock3 className="size-6" />
        ) : (
          <ArrowUpRight className="size-6" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{item.method.name}</p>
        <p className="mt-1 truncate text-xs text-slate-500">
          {new Date(item.createdAt).toLocaleString("en-US")} ·{" "}
          {item.reference}
        </p>
      </div>

      <div className="text-right">
        <p className="font-bold">
          -{money(item.amount, item.currency)}
        </p>
        <p className="mt-1 text-xs font-semibold text-slate-500">
          {item.status}
        </p>
      </div>
    </article>
  );
}

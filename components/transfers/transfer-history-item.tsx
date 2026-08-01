import { ArrowDownLeft, ArrowUpRight, ChevronRight } from "lucide-react";
import Link from "next/link";

import TransferStatusBadge from "@/components/transfers/transfer-status-badge";
import type { TransferHistoryItemData } from "@/lib/transfers/types";

type TransferHistoryItemProps = Readonly<{
  transfer: TransferHistoryItemData;
}>;

export default function TransferHistoryItem({
  transfer,
}: TransferHistoryItemProps) {
  const incoming = transfer.direction === "INCOMING";
  const Icon = incoming ? ArrowDownLeft : ArrowUpRight;

  return (
    <Link
      href={`/transfers/${transfer.id}`}
      className="flex items-center gap-3 py-4"
    >
      <span
        className={[
          "flex size-11 shrink-0 items-center justify-center rounded-full",
          incoming
            ? "bg-emerald-50 text-emerald-600"
            : "bg-violet-50 text-violet-600",
        ].join(" ")}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-slate-950">
          {transfer.counterpartyName}
        </span>
        <span className="mt-1 block truncate text-xs text-slate-500">
          {transfer.formattedDate}
        </span>
      </span>

      <span className="text-right">
        <span
          className={[
            "block text-sm font-bold",
            incoming ? "text-emerald-600" : "text-slate-950",
          ].join(" ")}
        >
          {transfer.formattedAmount}
        </span>
        <span className="mt-1 block">
          <TransferStatusBadge status={transfer.status} />
        </span>
      </span>

      <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
    </Link>
  );
}

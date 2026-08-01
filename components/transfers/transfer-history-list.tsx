import TransferEmptyState from "@/components/transfers/transfer-empty-state";
import TransferHistoryItem from "@/components/transfers/transfer-history-item";
import type { TransferHistoryItemData } from "@/lib/transfers/types";

type TransferHistoryListProps = Readonly<{
  transfers: TransferHistoryItemData[];
}>;

export default function TransferHistoryList({
  transfers,
}: TransferHistoryListProps) {
  if (transfers.length === 0) {
    return (
      <TransferEmptyState
        title="No transfers yet"
        description="Your sent and received transfers will appear here."
      />
    );
  }

  return (
    <div className="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white px-4">
      {transfers.map((transfer) => (
        <TransferHistoryItem
          key={transfer.id}
          transfer={transfer}
        />
      ))}
    </div>
  );
}

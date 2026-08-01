import EmptyHistory from "@/components/withdraw/empty-history";
import HistoryItem from "@/components/withdraw/history-item";
import type { WithdrawalHistoryRecord } from "@/types/withdrawal-history";

type HistoryListProps = {
  items: WithdrawalHistoryRecord[];
  loading?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
};

export default function HistoryList({
  items,
  loading = false,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
}: HistoryListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-2xl bg-white"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return <EmptyHistory />;
  }

  return (
    <div>
      <div className="space-y-3">
        {items.map((item) => (
          <HistoryItem key={item.id} item={item} />
        ))}
      </div>

      {hasMore && onLoadMore ? (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={loadingMore}
          className="mt-5 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-5 font-semibold text-slate-700 disabled:opacity-50"
        >
          {loadingMore ? "Loading..." : "Load more"}
        </button>
      ) : null}
    </div>
  );
}

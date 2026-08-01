"use client";

import HistoryList from "@/components/withdraw/history-list";
import WithdrawHeader from "@/components/withdraw/withdraw-header";
import { useWithdrawHistory } from "@/hooks/use-withdraw-history";

export default function WithdrawHistoryPage() {
  const history = useWithdrawHistory({
    initialLimit: 20,
    enabled: true,
  });

  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-slate-50 pb-28 text-slate-950">
      <section className="bg-white px-5 pb-5 pt-5 shadow-sm">
        <WithdrawHeader
          title="Withdrawal History"
          backHref="/withdraw"
        />
      </section>

      <section className="px-5 py-6">
        {history.error ? (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">
              {history.error}
            </p>
            <button
              type="button"
              onClick={() => void history.refresh()}
              className="mt-3 min-h-11 rounded-xl bg-red-600 px-4 text-sm font-bold text-white"
            >
              Try again
            </button>
          </div>
        ) : null}

        <HistoryList
          items={history.items}
          loading={history.loading}
          loadingMore={history.loadingMore}
          hasMore={history.hasMore}
          onLoadMore={() => void history.loadMore()}
        />
      </section>
    </main>
  );
}

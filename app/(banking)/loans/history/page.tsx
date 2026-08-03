"use client";

import ErrorState from "@/components/loans/error-state";
import LoansHeader from "@/components/loans/loans-header";
import LoadingState from "@/components/loans/loading-state";
import { useLoanHistory } from "@/hooks/loans/use-loan-history";

export default function LoanHistoryPage() {
  const {
    events,
    loading,
    error,
    refresh,
  } = useLoanHistory();

  return (
    <>
      <LoansHeader
        title="Loan History"
        subtitle="Track application, loan, installment and payment events."
        showBackButton
      />

      <div className="px-4 pb-8">
        {loading ? (
          <LoadingState
            showSummary={false}
          />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => {
              void refresh();
            }}
          />
        ) : events.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
            No loan history is available.
          </p>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm"
              >
                <p className="font-black text-slate-950">
                  {event.title}
                </p>

                {event.description ? (
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {event.description}
                  </p>
                ) : null}

                <p className="mt-3 text-xs font-semibold text-slate-400">
                  {new Date(
                    event.occurredAt,
                  ).toLocaleString(
                    "en-US",
                  )}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

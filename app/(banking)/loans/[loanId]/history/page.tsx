"use client";

import { useParams } from "next/navigation";

import LoanDetailsHeader from "@/components/loans/details/loan-details-header";
import ErrorState from "@/components/loans/error-state";
import LoadingState from "@/components/loans/loading-state";
import { useLoanHistory } from "@/hooks/loans/use-loan-history";

export default function LoanDetailHistoryPage() {
  const params = useParams<{
    loanId: string;
  }>();

  const {
    events,
    loading,
    error,
    refresh,
  } = useLoanHistory({
    loanId: params.loanId,
  });

  return (
    <>
      <LoanDetailsHeader
        title="Loan History"
        loanNumber={params.loanId}
        status={"ACTIVE"}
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
            No history is available for this loan.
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
                  <p className="mt-2 text-sm text-slate-500">
                    {event.description}
                  </p>
                ) : null}

                <p className="mt-3 text-xs text-slate-400">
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

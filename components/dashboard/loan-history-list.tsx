"use client";

import {
  ArrowRight,
  History,
} from "lucide-react";
import Link from "next/link";

import LoanHistoryCard from "@/components/dashboard/loan-history-card";
import ErrorState from "@/components/loans/error-state";
import LoadingState from "@/components/loans/loading-state";
import { useLoanHistory } from "@/hooks/loans/use-loan-history";

type LoanHistoryListProps = {
  limit?: number;
  historyHref?: string;
};

export default function LoanHistoryList({
  limit = 5,
  historyHref = "/loans/history",
}: LoanHistoryListProps) {
  const {
    events,
    loading,
    error,
    refresh,
  } = useLoanHistory();

  const safeLimit = Math.max(
    1,
    Math.min(10, limit),
  );

  const visibleEvents = events.slice(
    0,
    safeLimit,
  );

  return (
    <section
      aria-labelledby="dashboard-loan-history-title"
      className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
            <History
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <div>
            <h2
              id="dashboard-loan-history-title"
              className="text-base font-black text-slate-950"
            >
              Loan History
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Latest loan applications, payments and status updates.
            </p>
          </div>
        </div>

        <Link
          href={historyHref}
          className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-xl px-2 text-xs font-black text-violet-700 transition hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          View All
          <ArrowRight
            className="size-4"
            aria-hidden="true"
          />
        </Link>
      </div>

      <div className="mt-5">
        {loading ? (
          <LoadingState
            cardCount={2}
            showSummary={false}
          />
        ) : error ? (
          <ErrorState
            title="Unable to load loan history"
            message={error}
            onRetry={() => {
              void refresh();
            }}
          />
        ) : visibleEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
            <p className="text-sm font-black text-slate-800">
              No loan activity yet
            </p>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Submitted applications, payments and loan status changes will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleEvents.map(
              (event) => (
                <LoanHistoryCard
                  key={event.id}
                  event={event}
                />
              ),
            )}
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  LoaderCircle,
  Plus,
  RefreshCw,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import SupportTicketList from "@/components/support/tickets/support-ticket-list";
import type {
  SupportTicketDto,
} from "@/lib/support/types";

type TicketsApiResponse =
  | {
      success: true;
      items: SupportTicketDto[];
      nextCursor: string | null;
    }
  | {
      success: false;
      message?: string;
    };

export default function SupportTicketsPage() {
  const [tickets, setTickets] = useState<
    SupportTicketDto[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);
  const [error, setError] = useState<string | null>(
    null,
  );

  const loadTickets = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const response = await fetch(
          "/api/support/tickets?limit=50",
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
            credentials: "include",
            cache: "no-store",
          },
        );

        const payload = (await response
          .json()
          .catch(() => null)) as
          | TicketsApiResponse
          | null;

        if (
          !response.ok ||
          !payload ||
          payload.success !== true
        ) {
          throw new Error(
            payload &&
              payload.success === false &&
              typeof payload.message === "string"
              ? payload.message
              : "The support requests could not be loaded.",
          );
        }

        setTickets(payload.items);
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "The support requests could not be loaded.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/support"
              aria-label="Back to Support"
              className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <ArrowLeft
                className="size-5"
                aria-hidden="true"
              />
            </Link>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
                Novera Support
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                Support Requests
              </h1>
            </div>
          </div>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadTickets(true)}
            aria-label="Refresh support requests"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={[
                "size-4",
                refreshing ? "animate-spin" : "",
              ].join(" ")}
              aria-hidden="true"
            />
          </button>
        </header>

        <div className="mt-6 flex justify-end">
          <Link
            href="/support/contact"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
          >
            <Plus
              className="size-4"
              aria-hidden="true"
            />
            New request
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              className="size-7 animate-spin text-violet-600"
              aria-label="Loading support requests"
            />
          </div>
        ) : error ? (
          <section className="mt-6 rounded-[22px] border border-rose-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 size-5 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-bold text-slate-950">
                  Unable to load requests
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {error}
                </p>
              </div>
            </div>
          </section>
        ) : (
          <div className="mt-6">
            <SupportTicketList tickets={tickets} />
          </div>
        )}
      </div>
    </main>
  );
}

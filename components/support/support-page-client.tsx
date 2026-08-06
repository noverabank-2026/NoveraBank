"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  AlertCircle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import PopularTopics from "@/components/support/popular-topics";
import QuickSupportActions from "@/components/support/quick-support-actions";
import RecentSupportTickets from "@/components/support/recent-support-tickets";
import SupportHeader from "@/components/support/support-header";
import SupportSecurityNotice from "@/components/support/support-security-notice";
import SupportWelcomeBanner from "@/components/support/support-welcome-banner";
import type {
  SupportOverviewDto,
} from "@/lib/support/types";

type SupportOverviewApiResponse =
  | {
      success: true;
      data: SupportOverviewDto;
    }
  | {
      success: false;
      message?: string;
    };

export default function SupportPageClient() {
  const [overview, setOverview] =
    useState<SupportOverviewDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);
  const [error, setError] = useState<string | null>(
    null,
  );

  const loadOverview = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const response = await fetch("/api/support", {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          credentials: "include",
          cache: "no-store",
        });

        const payload = (await response
          .json()
          .catch(() => null)) as
          | SupportOverviewApiResponse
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
              : "The support page could not be loaded.",
          );
        }

        setOverview(payload.data);
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "The support page could not be loaded.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="mx-auto w-full max-w-3xl">
          <div className="flex min-h-72 items-center justify-center">
            <LoaderCircle
              className="size-7 animate-spin text-violet-600"
              aria-label="Loading support"
            />
          </div>
        </div>
      </main>
    );
  }

  if (!overview || error) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="mx-auto w-full max-w-3xl">
          <SupportHeader />

          <section className="mt-6 rounded-[24px] border border-rose-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <AlertCircle
                  className="size-5"
                  aria-hidden="true"
                />
              </span>

              <div>
                <h2 className="font-bold text-slate-950">
                  Support unavailable
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {error ??
                    "The support page could not be loaded."}
                </p>

                <button
                  type="button"
                  onClick={() => void loadOverview()}
                  className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
                >
                  <RefreshCw
                    className="size-4"
                    aria-hidden="true"
                  />
                  Try again
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <SupportHeader
              unreadNotifications={
                overview.unreadNotifications
              }
            />
          </div>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadOverview(true)}
            aria-label="Refresh support page"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={[
                "size-4",
                refreshing ? "animate-spin" : "",
              ].join(" ")}
              aria-hidden="true"
            />
          </button>
        </div>

        <SupportWelcomeBanner
          firstName={overview.firstName}
        />

        <QuickSupportActions
          liveChatAvailable={
            overview.liveChatAvailable
          }
        />

        <PopularTopics
          topics={overview.popularTopics}
        />

        <RecentSupportTickets
          tickets={overview.recentTickets}
        />

        <SupportSecurityNotice />
      </div>
    </main>
  );
}

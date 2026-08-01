"use client";

import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import {
  useSearchParams,
} from "next/navigation";
import {
  useMemo,
} from "react";

import PhysicalCardTracking from "@/components/cards/order/physical-card-tracking";
import type {
  TrackingStepData,
} from "@/components/cards/order/tracking-step";
import {
  useCardOrderTracking,
} from "@/hooks/cards/use-card-order-tracking";

const TRACKING_ORDER = [
  "PENDING",
  "APPROVED",
  "IN_PRODUCTION",
  "SHIPPED",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

type TrackingStatus =
  (typeof TRACKING_ORDER)[number];

type TrackingStepDefinition =
  Readonly<{
    status: TrackingStatus;
    title: string;
    description: string;
  }>;

const TRACKING_STEPS:
  readonly TrackingStepDefinition[] = [
    {
      status: "PENDING",
      title: "Request received",
      description:
        "Novera Bank received your physical card request.",
    },
    {
      status: "APPROVED",
      title: "Request approved",
      description:
        "Your physical card request has been approved.",
    },
    {
      status: "IN_PRODUCTION",
      title: "Card in production",
      description:
        "Your physical card is currently being prepared.",
    },
    {
      status: "SHIPPED",
      title: "Card shipped",
      description:
        "Your physical card has been handed over to the delivery carrier.",
    },
    {
      status: "IN_TRANSIT",
      title: "Card in transit",
      description:
        "Your physical card is currently on its way to your delivery address.",
    },
    {
      status: "OUT_FOR_DELIVERY",
      title: "Out for delivery",
      description:
        "Your physical card is scheduled to be delivered soon.",
    },
    {
      status: "DELIVERED",
      title: "Card delivered",
      description:
        "Your physical card has been delivered successfully.",
    },
  ];

function normalizeStatus(
  value: string,
): string {
  const normalized =
    value
      .trim()
      .toUpperCase()
      .replace(/[\s-]+/g, "_");

  if (
    normalized ===
    "REQUESTED"
  ) {
    return "PENDING";
  }

  if (
    normalized ===
    "PRODUCTION"
  ) {
    return "IN_PRODUCTION";
  }

  return normalized;
}

function getCurrentStepIndex(
  status: string,
): number {
  const normalizedStatus =
    normalizeStatus(
      status,
    );

  const index =
    TRACKING_ORDER.indexOf(
      normalizedStatus as
        TrackingStatus,
    );

  return index >= 0
    ? index
    : 0;
}

function buildTrackingSteps(
  status: string,
): TrackingStepData[] {
  const currentIndex =
    getCurrentStepIndex(
      status,
    );

  return TRACKING_STEPS.map(
    (
      step,
      index,
    ): TrackingStepData => ({
      id:
        step.status,

      title:
        step.title,

      description:
        step.description,

      completed:
        index <
        currentIndex,

      active:
        index ===
        currentIndex,
    }),
  );
}

function LoadingState() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 pb-28 pt-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-violet-50 text-violet-600">
              <Loader2
                className="size-6 animate-spin"
                aria-hidden="true"
              />
            </span>

            <h1 className="mt-5 text-xl font-bold text-slate-950">
              Loading tracking
            </h1>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              We are retrieving the latest information about your physical card order.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

function MissingOrderState() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 pb-28 pt-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-[30px] border border-amber-200 bg-white p-6 shadow-sm">
          <span className="flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <AlertCircle
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <h1 className="mt-5 text-2xl font-bold text-slate-950">
            Card order not selected
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            We could not find a card order identifier in this page address.
          </p>

          <Link
            href="/cards"
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden="true"
            />
            Back to cards
          </Link>
        </div>
      </div>
    </main>
  );
}

type ErrorStateProps =
  Readonly<{
    message: string;
    refreshing: boolean;
    onRetry: () =>
      Promise<void>;
  }>;

function ErrorState({
  message,
  refreshing,
  onRetry,
}: ErrorStateProps) {
  return (
    <main className="min-h-screen bg-slate-50 px-5 pb-28 pt-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-[30px] border border-rose-200 bg-white p-6 shadow-sm">
          <span className="flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertCircle
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <h1 className="mt-5 text-2xl font-bold text-slate-950">
            Tracking unavailable
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {message}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={
                refreshing
              }
              onClick={() => {
                void onRetry();
              }}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`size-4 ${
                  refreshing
                    ? "animate-spin"
                    : ""
                }`}
                aria-hidden="true"
              />
              Try again
            </button>

            <Link
              href="/cards"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft
                className="size-4"
                aria-hidden="true"
              />
              Back to cards
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CardOrderTrackingPage() {
  const searchParams =
    useSearchParams();

  const orderId =
    searchParams
      .get("order")
      ?.trim() ?? "";

  const {
    tracking,
    isLoading,
    isRefreshing,
    error,
    hasLoaded,
    refresh,
  } = useCardOrderTracking({
    orderId,
    autoLoad: true,

    /*
     * Set to null to disable automatic polling.
     * You can later use 30000 for a 30-second refresh.
     */
    refreshIntervalMs:
      null,
  });

  const steps =
    useMemo(
      () =>
        tracking
          ? buildTrackingSteps(
              tracking.status,
            )
          : [],
      [tracking],
    );

  if (!orderId) {
    return (
      <MissingOrderState />
    );
  }

  if (
    isLoading &&
    !hasLoaded
  ) {
    return <LoadingState />;
  }

  if (
    error &&
    !tracking
  ) {
    return (
      <ErrorState
        message={error}
        refreshing={
          isRefreshing
        }
        onRetry={refresh}
      />
    );
  }

  if (
    hasLoaded &&
    !tracking
  ) {
    return (
      <ErrorState
        message="Card delivery tracking could not be loaded."
        refreshing={
          isRefreshing
        }
        onRetry={refresh}
      />
    );
  }

  if (!tracking) {
    return <LoadingState />;
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-[radial-gradient(circle_at_top_right,_rgba(124,58,237,0.32),_transparent_36%),linear-gradient(180deg,#020617_0%,#071228_100%)] px-5 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))] text-white">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/cards"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden="true"
            />
            Back to cards
          </Link>

          <div className="mt-5 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Card Tracking
              </h1>

              <p className="mt-2 max-w-md text-sm leading-6 text-white/65">
                Follow the production and delivery progress of your Novera physical card.
              </p>
            </div>

            <button
              type="button"
              disabled={
                isRefreshing
              }
              onClick={() => {
                void refresh();
              }}
              aria-label="Refresh card tracking"
              title="Refresh tracking"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`size-5 ${
                  isRefreshing
                    ? "animate-spin"
                    : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>

      <section className="-mt-5 px-5 pb-10">
        <div className="mx-auto max-w-2xl">
          {error ? (
            <div
              role="alert"
              className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />

              <p>
                {error}
              </p>
            </div>
          ) : null}

          <PhysicalCardTracking
            reference={
              tracking.reference
            }
            status={
              tracking.status
            }
            carrier={
              tracking.carrierName
            }
            trackingNumber={
              tracking.trackingNumber
            }
            estimatedDelivery={
              tracking.estimatedDelivery
            }
            steps={steps}
            isRefreshing={
              isRefreshing
            }
          />
        </div>
      </section>
    </main>
  );
}
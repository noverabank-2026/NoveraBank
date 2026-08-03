"use client";

import { ArrowLeft, Pencil } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import DestinationError from "@/components/withdraw/destinations/destination-error";
import DestinationLoading from "@/components/withdraw/destinations/destination-loading";
import DestinationSummary from "@/components/withdraw/destinations/destination-summary";
import { useWithdrawDestination } from "@/hooks/withdraw/use-withdraw-destination";

export default function WithdrawDestinationDetailsPage() {
  const router = useRouter();
  const params = useParams<{
    destinationId: string;
  }>();

  const {
    destination,
    loading,
    error,
    refresh,
  } = useWithdrawDestination(
    params.destinationId,
  );

  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 pb-20 pt-5">
      <header className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="inline-flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-black text-slate-950">
            Destination details
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review and manage this withdrawal destination.
          </p>
        </div>
      </header>

      <section className="mt-7">
        {loading ? (
          <DestinationLoading />
        ) : error ? (
          <DestinationError
            message={error}
            onRetry={() => void refresh()}
          />
        ) : destination ? (
          <>
            <DestinationSummary
              destination={destination}
            />

            <dl className="mt-4 space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-sm text-slate-500">
                  Country
                </dt>
                <dd className="text-sm font-bold text-slate-900">
                  {destination.countryCode}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-sm text-slate-500">
                  Currency
                </dt>
                <dd className="text-sm font-bold text-slate-900">
                  {destination.currency}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-sm text-slate-500">
                  Status
                </dt>
                <dd className="text-sm font-bold text-slate-900">
                  {destination.isActive
                    ? "Active"
                    : "Inactive"}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() =>
                router.push(
                  `/withdraw/destinations/${destination.id}/edit`,
                )
              }
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 font-bold text-white"
            >
              <Pencil className="size-5" aria-hidden="true" />
              Edit destination
            </button>
          </>
        ) : null}
      </section>
    </main>
  );
}

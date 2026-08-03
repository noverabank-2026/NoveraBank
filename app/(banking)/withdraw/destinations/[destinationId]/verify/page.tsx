"use client";

import {
  ArrowLeft,
  BadgeCheck,
  ShieldCheck,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import DestinationError from "@/components/withdraw/destinations/destination-error";
import DestinationLoading from "@/components/withdraw/destinations/destination-loading";
import DestinationSummary from "@/components/withdraw/destinations/destination-summary";
import { useDestinationVerification } from "@/hooks/withdraw/use-destination-verification";
import { useWithdrawDestination } from "@/hooks/withdraw/use-withdraw-destination";

export default function VerifyWithdrawDestinationPage() {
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

  const {
    verifyDestination,
    loading: verifying,
    error: verificationError,
  } = useDestinationVerification();

  async function handleVerify(): Promise<void> {
    const verified = await verifyDestination(
      params.destinationId,
    );

    if (verified) {
      router.replace(
        `/withdraw/destinations/${verified.id}`,
      );
    }
  }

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

        <div>
          <h1 className="text-xl font-black text-slate-950">
            Verify destination
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Confirm that this destination belongs to you.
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

            <div className="mt-5 rounded-3xl border border-violet-100 bg-violet-50 p-5">
              <ShieldCheck
                className="size-7 text-violet-700"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-black text-violet-950">
                Ownership confirmation
              </h2>
              <p className="mt-2 text-sm leading-6 text-violet-900/75">
                By continuing, you confirm that you are authorized to use this destination.
              </p>
            </div>

            {verificationError ? (
              <p role="alert" className="mt-4 text-sm font-semibold text-red-600">
                {verificationError}
              </p>
            ) : null}

            <button
              type="button"
              onClick={() => void handleVerify()}
              disabled={
                verifying ||
                destination.isVerified
              }
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              <BadgeCheck className="size-5" aria-hidden="true" />
              {destination.isVerified
                ? "Already verified"
                : verifying
                  ? "Verifying..."
                  : "Confirm and verify"}
            </button>
          </>
        ) : null}
      </section>
    </main>
  );
}

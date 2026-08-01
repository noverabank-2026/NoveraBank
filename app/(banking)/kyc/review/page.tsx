"use client";

import {
  AlertCircle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import KycLayout from "@/components/kyc/kyc-layout";
import KycProgress from "@/components/kyc/kyc-progress";
import ReviewSection, {
  type KycReviewData,
} from "@/components/kyc/review-section";

type KycResponse = {
  data?: KycReviewData;
  application?: KycReviewData;
  message?: string;
  error?: string;
};

async function readJson(response: Response): Promise<KycResponse | null> {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  try {
    return (await response.json()) as KycResponse;
  } catch {
    return null;
  }
}

export default function ReviewPage() {
  const router = useRouter();
  const [data, setData] = useState<KycReviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReview = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/kyc", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const payload = await readJson(response);

      if (!response.ok) {
        throw new Error(
          payload?.message ??
            payload?.error ??
            "Unable to load your verification information.",
        );
      }

      const reviewData = payload?.data ?? payload?.application;

      if (!reviewData) {
        throw new Error(
          "Your verification information is incomplete.",
        );
      }

      setData(reviewData);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load your verification information.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReview();
  }, [loadReview]);

  return (
    <KycLayout
      progress={<KycProgress currentStep="review" />}
      title="Review and submit"
      description="Check every detail carefully before sending your identity verification for review."
      backHref="/kyc/selfie"
      contentSize="large"
    >
      {isLoading ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-[20px] border border-slate-200 bg-white p-8 text-center">
          <LoaderCircle
            aria-hidden="true"
            className="size-7 animate-spin text-violet-700"
          />

          <p className="mt-4 text-[12px] font-bold text-slate-900">
            Loading your verification details…
          </p>
        </div>
      ) : error ? (
        <div className="rounded-[20px] border border-red-200 bg-red-50 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-red-700"
            />

            <div className="min-w-0">
              <h2 className="text-[13px] font-extrabold text-red-950">
                Unable to load the review
              </h2>

              <p className="mt-1 text-[10px] leading-4 text-red-800">
                {error}
              </p>

              <button
                type="button"
                onClick={() => {
                  void loadReview();
                }}
                className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-[13px] bg-red-700 px-4 text-[10px] font-bold text-white"
              >
                <RefreshCw aria-hidden="true" className="size-3.5" />
                Try again
              </button>
            </div>
          </div>
        </div>
      ) : data ? (
        <ReviewSection
          data={data}
          onSuccess={() => {
            router.replace("/kyc/pending");
          }}
        />
      ) : null}
    </KycLayout>
  );
}

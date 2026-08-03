"use client";

import { useParams } from "next/navigation";
import {
  useEffect,
  useState,
} from "react";

import LoanDetailsHeader from "@/components/loans/details/loan-details-header";
import ErrorState from "@/components/loans/error-state";
import LoadingState from "@/components/loans/loading-state";
import type { LoanScheduleItem } from "@/types/loan-schedule";

type ScheduleResponse = {
  success?: boolean;
  message?: string;
  loan?: {
    loanNumber: string;
  };
  installments?: LoanScheduleItem[];
};

export default function LoanSchedulePage() {
  const params = useParams<{
    loanId: string;
  }>();

  const [data, setData] =
    useState<ScheduleResponse | null>(
      null,
    );
  const [loading, setLoading] =
    useState(true);
  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    async function load(): Promise<void> {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/loans/${encodeURIComponent(
            params.loanId,
          )}/schedule`,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        const payload =
          (await response
            .json()
            .catch(() => null)) as
            | ScheduleResponse
            | null;

        if (
          !response.ok ||
          !payload?.success
        ) {
          throw new Error(
            payload?.message ||
              "The payment schedule could not be loaded.",
          );
        }

        setData(payload);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The payment schedule could not be loaded.",
        );
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [params.loanId]);

  if (loading) {
    return (
      <div className="px-4 py-6">
        <LoadingState
          showSummary={false}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-8">
        <ErrorState message={error} />
      </div>
    );
  }

  return (
    <>
      <LoanDetailsHeader
        title="Payment Schedule"
        loanNumber={
          data?.loan?.loanNumber ??
          params.loanId
        }
        status={"ACTIVE"}
      />

      <div className="space-y-3 px-4 pb-8">
        {(data?.installments ?? []).map(
          (installment) => (
            <article
              key={installment.id}
              className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex justify-between gap-4">
                <div>
                  <p className="font-black text-slate-950">
                    Installment{" "}
                    {
                      installment.installmentNumber
                    }
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(
                      installment.dueDate,
                    ).toLocaleDateString(
                      "en-US",
                    )}
                  </p>
                </div>

                <p className="font-black text-violet-700">
                  {installment.totalDue}
                </p>
              </div>

              <p className="mt-3 text-xs font-bold text-slate-500">
                Status:{" "}
                {installment.status}
              </p>
            </article>
          ),
        )}
      </div>
    </>
  );
}

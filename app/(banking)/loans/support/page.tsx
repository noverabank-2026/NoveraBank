"use client";

import { useState } from "react";

import ErrorState from "@/components/loans/error-state";
import SubmitButton from "@/components/loans/forms/submit-button";
import LoansHeader from "@/components/loans/loans-header";

type SupportResponse = {
  success?: boolean;
  message?: string;
  ticket?: {
    reference: string;
  };
};

export default function LoanSupportPage() {
  const [subject, setSubject] =
    useState("");
  const [message, setMessage] =
    useState("");
  const [loanId, setLoanId] =
    useState("");
  const [loading, setLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);
  const [reference, setReference] =
    useState<string | null>(null);

  async function submit(): Promise<void> {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        "/api/loans/support",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
            Accept:
              "application/json",
          },
          body: JSON.stringify({
            subject,
            message,
            loanId:
              loanId.trim() || null,
          }),
        },
      );

      const payload =
        (await response
          .json()
          .catch(() => null)) as
          | SupportResponse
          | null;

      if (
        !response.ok ||
        !payload?.success
      ) {
        throw new Error(
          payload?.message ||
            "The support request could not be sent.",
        );
      }

      setReference(
        payload.ticket?.reference ??
          null,
      );
      setSubject("");
      setMessage("");
      setLoanId("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The support request could not be sent.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <LoansHeader
        title="Loan Support"
        subtitle="Contact Novera about a loan or application."
        showBackButton
      />

      <div className="space-y-5 px-4 pb-8">
        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-bold">
                Subject
              </span>
              <input
                value={subject}
                onChange={(event) =>
                  setSubject(
                    event.target.value,
                  )
                }
                className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4"
              />
            </label>

            <label className="block">
              <span className="text-sm font-bold">
                Loan ID (optional)
              </span>
              <input
                value={loanId}
                onChange={(event) =>
                  setLoanId(
                    event.target.value,
                  )
                }
                className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4"
              />
            </label>

            <label className="block">
              <span className="text-sm font-bold">
                Message
              </span>
              <textarea
                value={message}
                onChange={(event) =>
                  setMessage(
                    event.target.value,
                  )
                }
                rows={6}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
              />
            </label>

            <SubmitButton
              type="button"
              label="Send Request"
              loading={loading}
              disabled={
                subject.trim().length < 3 ||
                message.trim().length < 10
              }
              onClick={() => {
                void submit();
              }}
            />
          </div>
        </section>

        {error ? (
          <ErrorState
            title="Request not sent"
            message={error}
          />
        ) : null}

        {reference ? (
          <section className="rounded-[24px] border border-emerald-200 bg-emerald-50 p-5">
            <h2 className="font-black text-emerald-900">
              Support request created
            </h2>
            <p className="mt-2 text-sm text-emerald-700">
              Reference: {reference}
            </p>
          </section>
        ) : null}
      </div>
    </>
  );
}

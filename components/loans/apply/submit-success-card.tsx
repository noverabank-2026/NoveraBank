"use client";

import {
  CheckCircle2,
  Clock3,
  Download,
} from "lucide-react";
import Link from "next/link";
import {
  useState,
} from "react";

import ApplicationReference from "@/components/loans/apply/application-reference";

type SubmitSuccessCardProps = {
  applicationReference: string;
  estimatedReviewTime?: string;
  loansHref?: string;
  onDownloadConfirmation?: () =>
    void | Promise<void>;
};

export default function SubmitSuccessCard({
  applicationReference,
  estimatedReviewTime =
    "We will notify you when the application status changes.",
  loansHref = "/loans",
  onDownloadConfirmation,
}: SubmitSuccessCardProps) {
  const [copied, setCopied] =
    useState(false);
  const [downloading, setDownloading] =
    useState(false);

  async function handleCopy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(
        applicationReference,
      );
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleDownload(): Promise<void> {
    if (!onDownloadConfirmation) {
      return;
    }

    try {
      setDownloading(true);
      await onDownloadConfirmation();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section className="rounded-[28px] border border-emerald-100 bg-white p-5 text-center shadow-xl shadow-emerald-100/60">
      <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <CheckCircle2
          className="size-8"
          aria-hidden="true"
        />
      </span>

      <h1 className="mt-5 text-2xl font-black text-slate-950">
        Application Submitted
      </h1>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Your loan application has been received successfully.
      </p>

      <div className="mt-5 text-left">
        <ApplicationReference
          reference={
            applicationReference
          }
          copied={copied}
          onCopy={() =>
            void handleCopy()
          }
        />
      </div>

      <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left">
        <div className="flex items-start gap-3">
          <Clock3
            className="mt-0.5 size-5 shrink-0 text-amber-700"
            aria-hidden="true"
          />

          <div>
            <p className="text-sm font-black text-amber-900">
              Status: Under Review
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              {estimatedReviewTime}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        <Link
          href={loansHref}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-black text-white shadow-lg shadow-violet-200 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
        >
          Go to My Loans
        </Link>

        {onDownloadConfirmation ? (
          <button
            type="button"
            onClick={() =>
              void handleDownload()
            }
            disabled={downloading}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-black text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download
              className="size-4"
              aria-hidden="true"
            />
            {downloading
              ? "Preparing..."
              : "Download Confirmation"}
          </button>
        ) : null}
      </div>
    </section>
  );
}

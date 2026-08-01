"use client";

import {
  Copy,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import {
  useState,
} from "react";

type CardSensitiveDetailsProps = Readonly<{
  maskedNumber: string;
  fullNumber?: string | null;
  expiry: string;
  cvv?: string | null;
}>;

async function copyToClipboard(
  value: string,
): Promise<void> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard
  ) {
    await navigator.clipboard.writeText(value);
  }
}

export default function CardSensitiveDetails({
  maskedNumber,
  fullNumber,
  expiry,
  cvv,
}: CardSensitiveDetailsProps) {
  const [visible, setVisible] =
    useState(false);
  const [copied, setCopied] =
    useState(false);

  const displayedNumber =
    visible && fullNumber
      ? fullNumber
      : maskedNumber;

  const displayedCvv =
    visible && cvv
      ? cvv
      : "•••";

  async function handleCopy() {
    if (!fullNumber) {
      return;
    }

    await copyToClipboard(fullNumber);
    setCopied(true);

    window.setTimeout(() => {
      setCopied(false);
    }, 1500);
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Card details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Sensitive information is protected.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setVisible((current) => !current)
          }
          aria-label={
            visible
              ? "Hide card details"
              : "Show card details"
          }
          className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
        >
          {visible ? (
            <EyeOff
              className="size-5"
              aria-hidden="true"
            />
          ) : (
            <Eye
              className="size-5"
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      <div className="mt-5 rounded-2xl bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Card number
            </p>

            <p className="mt-1 break-all font-mono text-base font-bold tracking-wider text-slate-950">
              {displayedNumber}
            </p>
          </div>

          {fullNumber ? (
            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm"
              aria-label="Copy card number"
            >
              <Copy
                className="size-4"
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Expiry
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {expiry}
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              CVV
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {displayedCvv}
            </p>
          </div>
        </div>
      </div>

      {copied ? (
        <p
          role="status"
          className="mt-3 text-xs font-semibold text-emerald-600"
        >
          Card number copied.
        </p>
      ) : null}

      <div className="mt-5 flex gap-3 rounded-2xl bg-violet-50 p-4 text-violet-800">
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />

        <p className="text-xs leading-5">
          Never share your card number, CVV or PIN by email, message or phone.
        </p>
      </div>
    </section>
  );
}

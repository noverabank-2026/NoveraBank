"use client";

import { Loader2, LockKeyhole } from "lucide-react";
import { useState } from "react";

import type { TransferConfirmationResult } from "@/lib/transfers/types";

type TransferConfirmationFormProps = Readonly<{
  quoteId: string;
  onSuccess: (result: TransferConfirmationResult) => void;
}>;

export default function TransferConfirmationForm({
  quoteId,
  onSuccess,
}: TransferConfirmationFormProps) {
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    if (submitting || code.trim().length < 4) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const idempotencyKey = crypto.randomUUID();

      const response = await fetch("/api/banking/transfers/confirm", {
        method: "POST",
        cache: "no-store",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          quoteId,
          confirmationCode: code.trim(),
          idempotencyKey,
        }),
      });

      const payload = (await response.json()) as {
        success?: boolean;
        transfer?: TransferConfirmationResult;
        message?: string;
      };

      if (!response.ok || !payload.transfer) {
        throw new Error(payload.message || "Transfer confirmation failed.");
      }

      onSuccess(payload.transfer);
    } catch (confirmationError) {
      setError(
        confirmationError instanceof Error
          ? confirmationError.message
          : "Transfer confirmation failed.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-950">Confirm transfer</h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your verification code to continue.
          </p>
        </div>
      </div>

      <input
        value={code}
        onChange={(event) =>
          setCode(event.target.value.replace(/\D/g, "").slice(0, 8))
        }
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="Verification code"
        className="mt-5 min-h-14 w-full rounded-2xl border border-slate-200 px-4 text-center text-xl font-bold tracking-[0.3em] text-slate-950 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
      />

      {error ? (
        <p className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={confirm}
        disabled={submitting || code.trim().length < 4}
        className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? (
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        ) : null}
        Confirm Transfer
      </button>
    </section>
  );
}

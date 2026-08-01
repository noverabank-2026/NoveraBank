"use client";

import { Loader2, Landmark } from "lucide-react";
import { useEffect, useState } from "react";

import type { ResolvedIbanRecipient } from "@/lib/transfers/types";

type IbanRecipientInputProps = Readonly<{
  value: string;
  onChange: (value: string) => void;
  onResolved: (recipient: ResolvedIbanRecipient | null) => void;
}>;

function formatIban(value: string): string {
  return value
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 34)
    .match(/.{1,4}/g)
    ?.join(" ") ?? "";
}

export default function IbanRecipientInput({
  value,
  onChange,
  onResolved,
}: IbanRecipientInputProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const normalized = value.replace(/\s+/g, "").toUpperCase();

    if (normalized.length < 15) {
      onResolved(null);
      setError(null);
      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/banking/transfers/resolve-iban", {
          method: "POST",
          signal: controller.signal,
          cache: "no-store",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ iban: normalized }),
        });

        const payload = (await response.json()) as {
          success?: boolean;
          recipient?: ResolvedIbanRecipient;
          message?: string;
        };

        if (!response.ok || !payload.recipient) {
          throw new Error(payload.message || "This IBAN could not be resolved.");
        }

        onResolved(payload.recipient);
      } catch (resolveError) {
        if (controller.signal.aborted) {
          return;
        }

        onResolved(null);
        setError(
          resolveError instanceof Error
            ? resolveError.message
            : "This IBAN could not be resolved.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 450);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [onResolved, value]);

  return (
    <div>
      <label className="relative block">
        <span className="sr-only">Recipient IBAN</span>
        <Landmark
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          value={value}
          onChange={(event) => onChange(formatIban(event.target.value))}
          placeholder="DE00 0000 0000 0000 0000 00"
          autoCapitalize="characters"
          spellCheck={false}
          className="min-h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-sm font-semibold tracking-[0.08em] text-slate-950 outline-none transition placeholder:tracking-normal placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
        />
        {loading ? (
          <Loader2
            className="absolute right-4 top-1/2 size-5 -translate-y-1/2 animate-spin text-violet-600"
            aria-hidden="true"
          />
        ) : null}
      </label>

      {error ? (
        <p className="mt-2 text-sm font-medium text-rose-600" role="alert">
          {error}
        </p>
      ) : (
        <p className="mt-2 text-xs text-slate-500">
          Only eligible Novera Bank IBANs are supported in this transfer flow.
        </p>
      )}
    </div>
  );
}

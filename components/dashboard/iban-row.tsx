"use client";

import { Check, Copy } from "lucide-react";
import { useCallback, useState } from "react";

type IbanRowProps = {
  iban: string | null;
};

export default function IbanRow({
  iban,
}: IbanRowProps) {
  const [copied, setCopied] = useState(false);

  const copyIban = useCallback(async () => {
    if (!iban) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        iban.replace(/\s+/g, ""),
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }, [iban]);

  return (
    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/10 px-3.5 py-3">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">
          IBAN
        </p>
        <p className="mt-1 break-all text-[12px] font-semibold tracking-[0.08em] text-white">
          {iban ?? "Not available"}
        </p>
      </div>

      <button
        type="button"
        onClick={copyIban}
        disabled={!iban}
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-40"
        aria-label={copied ? "IBAN copied" : "Copy IBAN"}
      >
        {copied ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <Copy className="size-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

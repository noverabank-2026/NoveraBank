"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

type IbanDisplayProps = {
  iban: string | null;
  compact?: boolean;
};

function formatIban(value: string | null): string {
  if (!value) return "IBAN unavailable";
  const normalized = value.replace(/\s+/g, "").toUpperCase();
  return normalized.match(/.{1,4}/g)?.join(" ") ?? normalized;
}

export default function IbanDisplay({
  iban,
  compact = false,
}: IbanDisplayProps) {
  const [copied, setCopied] = useState(false);
  const displayValue = formatIban(iban);

  async function copyIban() {
    if (!iban) return;
    await navigator.clipboard.writeText(
      iban.replace(/\s+/g, "").toUpperCase(),
    );
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <p
        className={[
          "min-w-0 flex-1 truncate text-white/85",
          compact ? "text-xs" : "text-sm",
        ].join(" ")}
      >
        {displayValue}
      </p>

      {iban ? (
        <button
          type="button"
          onClick={copyIban}
          aria-label="Copy IBAN"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
        >
          {copied ? (
            <Check className="size-4" />
          ) : (
            <Copy className="size-4" />
          )}
        </button>
      ) : null}
    </div>
  );
}

"use client";

import {
  Check,
  Copy,
} from "lucide-react";
import { useState } from "react";

type CopyFieldProps = {
  label: string;
  value: string;
  monospace?: boolean;
};

export default function CopyField({
  label,
  value,
  monospace = false,
}: CopyFieldProps) {
  const [copied, setCopied] =
    useState(false);

  async function copy(): Promise<void> {
    await navigator.clipboard.writeText(
      value,
    );
    setCopied(true);

    window.setTimeout(
      () => setCopied(false),
      1500,
    );
  }

  return (
    <div className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-500">
          {label}
        </p>
        <p
          className={[
            "mt-1 break-all text-sm font-black text-slate-950",
            monospace
              ? "font-mono"
              : "",
          ].join(" ")}
        >
          {value}
        </p>
      </div>

      <button
        type="button"
        onClick={() => void copy()}
        aria-label={`Copy ${label}`}
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700"
      >
        {copied ? (
          <Check
            className="size-4"
            aria-hidden="true"
          />
        ) : (
          <Copy
            className="size-4"
            aria-hidden="true"
          />
        )}
      </button>
    </div>
  );
}

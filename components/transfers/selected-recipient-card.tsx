"use client";

import { ChevronRight, X } from "lucide-react";

import type { NoveraRecipient } from "@/lib/transfers/types";

type SelectedRecipientCardProps = Readonly<{
  recipient: NoveraRecipient;
  onClear: () => void;
}>;

export default function SelectedRecipientCard({
  recipient,
  onClear,
}: SelectedRecipientCardProps) {
  const initials = recipient.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
        {initials || "NU"}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-slate-950">
          {recipient.displayName}
        </p>
        <p className="mt-1 truncate text-xs text-slate-500">
          {recipient.maskedIdentifier}
        </p>
      </div>

      <span className="rounded-lg bg-violet-50 px-2 py-1 text-[10px] font-bold text-violet-700">
        Novera User
      </span>

      <ChevronRight className="size-4 text-slate-400" aria-hidden="true" />

      <button
        type="button"
        onClick={onClear}
        className="flex size-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        aria-label="Remove selected recipient"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

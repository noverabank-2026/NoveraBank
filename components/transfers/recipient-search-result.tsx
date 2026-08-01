import { ChevronRight } from "lucide-react";

import type { NoveraRecipient } from "@/lib/transfers/types";

type RecipientSearchResultProps = Readonly<{
  recipient: NoveraRecipient;
  onSelect: (recipient: NoveraRecipient) => void;
}>;

export default function RecipientSearchResult({
  recipient,
  onSelect,
}: RecipientSearchResultProps) {
  const initials = recipient.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <button
      type="button"
      onClick={() => onSelect(recipient)}
      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-violet-300 hover:bg-violet-50/40"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
        {initials || "NU"}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-slate-950">
          {recipient.displayName}
        </span>
        <span className="mt-1 block truncate text-xs text-slate-500">
          {recipient.maskedIdentifier}
        </span>
      </span>

      <span className="rounded-lg bg-violet-50 px-2 py-1 text-[10px] font-bold text-violet-700">
        Novera User
      </span>

      <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
    </button>
  );
}

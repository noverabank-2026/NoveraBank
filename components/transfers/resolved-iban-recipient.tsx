import { BadgeCheck, Landmark } from "lucide-react";

import type { ResolvedIbanRecipient } from "@/lib/transfers/types";

type ResolvedIbanRecipientProps = Readonly<{
  recipient: ResolvedIbanRecipient;
}>;

export default function ResolvedIbanRecipientCard({
  recipient,
}: ResolvedIbanRecipientProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-600">
        <Landmark className="size-5" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-bold text-slate-950">
            {recipient.displayName}
          </p>
          <BadgeCheck className="size-4 text-emerald-600" aria-hidden="true" />
        </div>
        <p className="mt-1 truncate text-xs tracking-[0.06em] text-slate-500">
          {recipient.formattedIban}
        </p>
      </div>

      <span className="rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-emerald-700">
        VERIFIED
      </span>
    </div>
  );
}

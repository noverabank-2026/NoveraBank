import { ChevronDown, CreditCard } from "lucide-react";

import type { TransferSourceAccount } from "@/lib/transfers/types";

type SourceAccountCardProps = Readonly<{
  account: TransferSourceAccount;
  onSelect?: () => void;
}>;

export default function SourceAccountCard({
  account,
  onSelect,
}: SourceAccountCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex min-h-[136px] w-full items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.03] p-4 text-left transition hover:bg-white/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
    >
      <span className="flex h-28 w-40 shrink-0 flex-col justify-between rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-blue-600 p-4 text-white shadow-lg">
        <span className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide">
          <span>Novera</span>
          <span>Debit</span>
        </span>
        <CreditCard className="size-6" aria-hidden="true" />
        <span className="text-xs font-semibold tracking-[0.2em]">
          •••• {account.maskedAccountNumber.slice(-4)}
        </span>
      </span>

      <span className="min-w-0 flex-1 text-white">
        <span className="block truncate text-sm font-semibold text-white/80">
          {account.displayName}
        </span>
        <span className="mt-1 block text-2xl font-bold tracking-tight">
          {account.formattedAvailableBalance}
        </span>
        <span className="mt-1 block text-sm text-white/60">
          Available Balance
        </span>
      </span>

      <ChevronDown className="size-5 shrink-0 text-white/60" aria-hidden="true" />
    </button>
  );
}

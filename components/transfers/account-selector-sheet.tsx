"use client";

import { Check, X } from "lucide-react";

import type { TransferSourceAccount } from "@/lib/transfers/types";

type AccountSelectorSheetProps = Readonly<{
  open: boolean;
  accounts: TransferSourceAccount[];
  selectedAccountId: string;
  onClose: () => void;
  onSelect: (accountId: string) => void;
}>;

export default function AccountSelectorSheet({
  open,
  accounts,
  selectedAccountId,
  onClose,
  onSelect,
}: AccountSelectorSheetProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Select source account"
    >
      <div className="w-full rounded-t-[30px] bg-white px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-950">Select account</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            aria-label="Close account selector"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 max-h-[65dvh] space-y-3 overflow-y-auto">
          {accounts.map((account) => {
            const selected = account.id === selectedAccountId;

            return (
              <button
                key={account.id}
                type="button"
                onClick={() => onSelect(account.id)}
                disabled={!account.eligible}
                className={[
                  "flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition",
                  selected
                    ? "border-violet-400 bg-violet-50"
                    : "border-slate-200 bg-white hover:bg-slate-50",
                  account.eligible
                    ? ""
                    : "cursor-not-allowed opacity-50",
                ].join(" ")}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-sm font-bold text-white">
                  {account.currency}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-slate-950">
                    {account.displayName}
                  </span>
                  <span className="mt-1 block truncate text-xs text-slate-500">
                    {account.maskedIban ?? account.maskedAccountNumber}
                  </span>
                </span>

                <span className="text-right">
                  <span className="block text-sm font-bold text-slate-950">
                    {account.formattedAvailableBalance}
                  </span>
                  {selected ? (
                    <Check
                      className="ml-auto mt-1 size-4 text-violet-600"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

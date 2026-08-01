"use client";

import {
  Check,
  Landmark,
} from "lucide-react";

export type PhysicalCardAccountOption = {
  id: string;
  displayName: string;
  iban: string | null;
  currency: string;
  formattedAvailableBalance: string;
  eligible: boolean;
};

type PhysicalCardAccountSelectorProps = Readonly<{
  accounts: PhysicalCardAccountOption[];
  selectedAccountId: string;
  disabled?: boolean;
  onSelect: (accountId: string) => void;
}>;

export default function PhysicalCardAccountSelector({
  accounts,
  selectedAccountId,
  disabled = false,
  onSelect,
}: PhysicalCardAccountSelectorProps) {
  return (
    <section
      aria-labelledby="physical-card-account-title"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2
          id="physical-card-account-title"
          className="text-lg font-bold text-slate-950"
        >
          Link an account
        </h2>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          Card transactions will be debited from the selected account.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {accounts.map((account) => {
          const selected =
            account.id === selectedAccountId;

          return (
            <button
              key={account.id}
              type="button"
              disabled={disabled || !account.eligible}
              onClick={() => onSelect(account.id)}
              aria-pressed={selected}
              className={[
                "flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition",
                selected
                  ? "border-violet-500 bg-violet-50 ring-4 ring-violet-100"
                  : "border-slate-200 bg-white hover:border-violet-200",
                disabled || !account.eligible
                  ? "cursor-not-allowed opacity-60"
                  : "",
              ].join(" ")}
            >
              <span
                className={[
                  "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                  selected
                    ? "bg-violet-600 text-white"
                    : "bg-slate-100 text-slate-600",
                ].join(" ")}
              >
                <Landmark
                  className="size-5"
                  aria-hidden="true"
                />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-slate-950">
                  {account.displayName}
                </span>

                <span className="mt-1 block truncate text-xs text-slate-500">
                  {account.iban ?? "IBAN unavailable"}
                </span>
              </span>

              <span className="text-right">
                <span className="block text-sm font-bold text-slate-950">
                  {account.formattedAvailableBalance}
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  {account.currency}
                </span>
              </span>

              <span
                className={[
                  "flex size-6 shrink-0 items-center justify-center rounded-full border",
                  selected
                    ? "border-violet-600 bg-violet-600 text-white"
                    : "border-slate-300 text-transparent",
                ].join(" ")}
              >
                <Check
                  className="size-3.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

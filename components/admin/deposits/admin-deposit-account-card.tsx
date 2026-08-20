"use client";

import {
  BadgeEuro,
  Building2,
  CreditCard,
  Landmark,
} from "lucide-react";

import type {
  AdminDepositAccount,
} from "@/lib/admin/deposits/types";

type AdminDepositAccountCardProps = {
  account: AdminDepositAccount;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).format(amount);
}

export default function AdminDepositAccountCard({
  account,
}: AdminDepositAccountCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-extrabold text-slate-950">
        Destination account
      </h3>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Info
          icon={Building2}
          label="Account name"
          value={account.displayName ?? "Novera Main Account"}
        />
        <Info
          icon={CreditCard}
          label="Account number"
          value={account.accountNumber}
        />
        <Info
          icon={Landmark}
          label="IBAN"
          value={account.iban ?? "Not available"}
        />
        <Info
          icon={BadgeEuro}
          label="Account status"
          value={account.status}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Balance
          label="Available balance"
          value={formatMoney(
            account.availableBalance,
            account.currency,
          )}
        />
        <Balance
          label="Current balance"
          value={formatMoney(
            account.currentBalance,
            account.currency,
          )}
        />
      </div>
    </section>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <div className="flex items-center gap-2 text-slate-500">
        <Icon aria-hidden="true" className="size-4" />
        <span className="text-[11px] font-bold uppercase tracking-[0.08em]">
          {label}
        </span>
      </div>
      <p className="mt-2 break-all text-sm font-extrabold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function Balance({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-violet-100 bg-violet-50 p-4">
      <p className="text-xs font-bold text-violet-600">{label}</p>
      <p className="mt-2 text-xl font-extrabold text-violet-950">
        {value}
      </p>
    </div>
  );
}

"use client";

import {
  CalendarDays,
  CircleDollarSign,
  Hash,
  WalletCards,
} from "lucide-react";

import type {
  AdminDepositDetails,
} from "@/lib/admin/deposits/types";

type AdminDepositPaymentCardProps = {
  deposit: AdminDepositDetails;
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

function formatDate(value: string | null): string {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminDepositPaymentCard({
  deposit,
}: AdminDepositPaymentCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-extrabold text-slate-950">
        Deposit information
      </h3>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Info
          icon={CircleDollarSign}
          label="Requested amount"
          value={formatMoney(deposit.amount, deposit.currency)}
        />
        <Info
          icon={WalletCards}
          label="Payment method"
          value={
            deposit.paymentMethod.displayName ??
            deposit.paymentMethod.method.replaceAll("_", " ")
          }
        />
        <Info
          icon={Hash}
          label="Deposit reference"
          value={deposit.reference}
        />
        <Info
          icon={CalendarDays}
          label="Customer confirmation"
          value={formatDate(deposit.confirmedByCustomerAt)}
        />
      </div>

      {deposit.failureReason ? (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4">
          <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-rose-600">
            Decision reason
          </p>
          <p className="mt-2 text-sm leading-6 text-rose-800">
            {deposit.failureReason}
          </p>
        </div>
      ) : null}
    </section>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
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
      <p className="mt-2 break-words text-sm font-extrabold text-slate-900">
        {value}
      </p>
    </div>
  );
}

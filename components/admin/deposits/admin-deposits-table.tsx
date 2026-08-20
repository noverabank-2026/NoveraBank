"use client";

import {
  Inbox,
  LoaderCircle,
} from "lucide-react";

import type {
  AdminDepositListItem,
} from "@/lib/admin/deposits/types";

import AdminDepositRow from "./admin-deposit-row";

type AdminDepositsTableProps = {
  items: AdminDepositListItem[];
  loading: boolean;
  onOpen: (depositId: string) => void;
};

export default function AdminDepositsTable({
  items,
  loading,
  onOpen,
}: AdminDepositsTableProps) {
  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="text-center">
          <LoaderCircle
            aria-hidden="true"
            className="mx-auto size-7 animate-spin text-violet-700"
          />
          <p className="mt-3 text-sm font-semibold text-slate-500">
            Loading deposit requests…
          </p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white">
        <div className="px-6 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Inbox aria-hidden="true" className="size-6" />
          </span>

          <h2 className="mt-4 text-lg font-extrabold text-slate-900">
            No deposit requests found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Try changing the filters or refresh the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[1050px] w-full border-collapse">
          <thead className="bg-slate-50">
            <tr className="border-b border-slate-200 text-left">
              <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">
                Reference
              </th>
              <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">
                Customer
              </th>
              <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">
                Method
              </th>
              <th className="px-4 py-3 text-right text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">
                Amount
              </th>
              <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">
                Proof
              </th>
              <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">
                Status
              </th>
              <th className="px-4 py-3 text-right text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {items.map((deposit) => (
              <AdminDepositRow
                key={deposit.id}
                deposit={deposit}
                onOpen={onOpen}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

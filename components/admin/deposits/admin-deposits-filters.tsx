"use client";

import type { TransactionStatus } from "@prisma/client";
import {
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import type {
  AdminDepositMethod,
} from "@/lib/admin/deposits/types";

export type AdminDepositFiltersValue = {
  search: string;
  status: TransactionStatus | "";
  method: AdminDepositMethod | "";
};

type AdminDepositsFiltersProps = {
  value: AdminDepositFiltersValue;
  onChange: (value: AdminDepositFiltersValue) => void;
};

export default function AdminDepositsFilters({
  value,
  onChange,
}: AdminDepositsFiltersProps) {
  const hasFilters =
    Boolean(value.search) ||
    Boolean(value.status) ||
    Boolean(value.method);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
        <SlidersHorizontal aria-hidden="true" className="size-4 text-violet-700" />
        Filters
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(260px,1fr)_220px_220px_auto]">
        <label className="relative block">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={value.search}
            onChange={(event) =>
              onChange({
                ...value,
                search: event.target.value,
              })
            }
            placeholder="Search reference, customer, email or IBAN"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />
        </label>

        <select
          value={value.status}
          onChange={(event) =>
            onChange({
              ...value,
              status:
                event.target.value as AdminDepositFiltersValue["status"],
            })
          }
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
        >
          <option value="">All statuses</option>
          <option value="CREATED">Created</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="AUTHORIZED">Authorized</option>
          <option value="COMPLETED">Completed</option>
          <option value="FAILED">Not confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <select
          value={value.method}
          onChange={(event) =>
            onChange({
              ...value,
              method:
                event.target.value as AdminDepositFiltersValue["method"],
            })
          }
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
        >
          <option value="">All methods</option>
          <option value="BANK_TRANSFER">Bank transfer</option>
          <option value="CRYPTO_USDT_TRC20">USDT TRC20</option>
          <option value="UNKNOWN">Unknown</option>
        </select>

        <button
          type="button"
          onClick={() =>
            onChange({
              search: "",
              status: "",
              method: "",
            })
          }
          disabled={!hasFilters}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X aria-hidden="true" className="size-4" />
          Clear
        </button>
      </div>
    </section>
  );
}

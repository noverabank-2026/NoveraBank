"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";

export type AdminLoanTableItem = {
  id: string;
  publicId: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  requestedAmount: string;
  approvedAmount?: string | null;
  currency: string;
  termMonths: number;
  purpose?: string | null;
  status: string;
  submittedAt: string;
  updatedAt: string;
};

export type LoanTableProps = {
  loans: AdminLoanTableItem[];
  loading?: boolean;
  emptyMessage?: string;
  pageSize?: number;
  onViewLoan: (loan: AdminLoanTableItem) => void;
};

const statusStyles: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-amber-100 text-amber-700",
  INFORMATION_REQUIRED: "bg-orange-100 text-orange-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  FUNDED: "bg-violet-100 text-violet-700",
  ACTIVE: "bg-indigo-100 text-indigo-700",
  REJECTED: "bg-rose-100 text-rose-700",
  CANCELLED: "bg-slate-100 text-slate-600",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  DEFAULTED: "bg-red-100 text-red-700",
};

function formatCurrency(value: string, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatStatus(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

export default function LoanTable({
  loans,
  loading = false,
  emptyMessage = "No loan applications found.",
  pageSize = 10,
  onViewLoan,
}: LoanTableProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const statuses = useMemo(
    () =>
      Array.from(
        new Set(loans.map((loan) => loan.status).filter(Boolean)),
      ).sort(),
    [loans],
  );

  const filteredLoans = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return loans.filter((loan) => {
      const matchesStatus =
        status === "ALL" || loan.status === status;

      const matchesSearch =
        normalizedSearch.length === 0 ||
        [
          loan.reference,
          loan.publicId,
          loan.customerName,
          loan.customerEmail,
          loan.purpose ?? "",
        ].some((value) =>
          value.toLowerCase().includes(normalizedSearch),
        );

      return matchesStatus && matchesSearch;
    });
  }, [loans, search, status]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredLoans.length / pageSize),
  );

  const currentPage = Math.min(page, totalPages);
  const visibleLoans = filteredLoans.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function updateStatus(value: string) {
    setStatus(value);
    setPage(1);
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Loan Applications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review and manage customer loan requests.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative min-w-0 sm:w-72">
            <span className="sr-only">Search loans</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Search reference or customer"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </label>

          <label>
            <span className="sr-only">Filter by status</span>
            <select
              value={status}
              onChange={(event) => updateStatus(event.target.value)}
              className="h-11 min-w-40 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            >
              <option value="ALL">All statuses</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {formatStatus(item)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead className="bg-slate-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-4">Reference</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Term</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Submitted</th>
              <th className="px-5 py-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <tr key={index} className="animate-pulse">
                    {Array.from({ length: 7 }).map((__, cellIndex) => (
                      <td key={cellIndex} className="px-5 py-4">
                        <div className="h-4 rounded bg-slate-100" />
                      </td>
                    ))}
                  </tr>
                ))
              : visibleLoans.map((loan) => (
                  <tr
                    key={loan.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {loan.reference}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {loan.publicId}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {loan.customerName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {loan.customerEmail}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {formatCurrency(
                        loan.approvedAmount ??
                          loan.requestedAmount,
                        loan.currency,
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {loan.termMonths} months
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={[
                          "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                          statusStyles[loan.status] ??
                            "bg-slate-100 text-slate-700",
                        ].join(" ")}
                      >
                        {formatStatus(loan.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatDate(loan.submittedAt)}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onViewLoan(loan)}
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                      >
                        <Eye className="size-4" aria-hidden="true" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {!loading && visibleLoans.length === 0 ? (
        <div className="px-5 py-14 text-center">
          <p className="font-semibold text-slate-700">{emptyMessage}</p>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting the search or status filter.
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-700">
            {visibleLoans.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-700">
            {filteredLoans.length}
          </span>{" "}
          applications
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            aria-label="Previous page"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>

          <span className="min-w-24 text-center text-sm font-semibold text-slate-700">
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() =>
              setPage((value) => Math.min(totalPages, value + 1))
            }
            aria-label="Next page"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

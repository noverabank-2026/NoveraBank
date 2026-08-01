"use client";

import {
  ChevronLeft,
  ChevronRight,
  FileSearch,
  Search,
} from "lucide-react";
import Link from "next/link";
import {
  useMemo,
  useState,
} from "react";

import KycStatusBadge from "@/components/admin/kyc/kyc-status-badge";
import type {
  AdminKycListItem,
  AdminKycPagination,
} from "@/lib/admin/kyc/types";

type KycListProps = {
  cases: AdminKycListItem[];
  pagination: AdminKycPagination;
  initialSearch?: string;
  initialStatus?: string;
};

function formatDate(value: string | null): string {
  if (!value) {
    return "Not submitted";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function buildHref({
  page,
  search,
  status,
}: {
  page: number;
  search: string;
  status: string;
}): string {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (status) {
    params.set("status", status);
  }

  params.set("page", String(page));

  return `/admin/kyc?${params.toString()}`;
}

export default function KycList({
  cases,
  pagination,
  initialSearch = "",
  initialStatus = "",
}: KycListProps) {
  const [search, setSearch] =
    useState(initialSearch);
  const [status, setStatus] =
    useState(initialStatus);

  const searchHref = useMemo(
    () =>
      buildHref({
        page: 1,
        search,
        status,
      }),
    [search, status],
  );

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
          <label className="relative block">
            <span className="sr-only">
              Search KYC cases
            </span>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by name, email or reference"
              className="min-h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            />
          </label>

          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className="min-h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            aria-label="Filter by KYC status"
          >
            <option value="">All statuses</option>
            <option value="PENDING_REVIEW">
              Pending review
            </option>
            <option value="MANUAL_REVIEW">
              Manual review
            </option>
            <option value="VERIFIED">
              Verified
            </option>
            <option value="REJECTED">
              Rejected
            </option>
            <option value="EXPIRED">
              Information required
            </option>
          </select>

          <Link
            href={searchHref}
            className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
          >
            Apply filters
          </Link>
        </div>
      </div>

      {cases.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <FileSearch
              className="size-6"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-950">
            No KYC cases found
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            There are no verification cases matching the selected filters.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="hidden overflow-x-auto lg:block">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Customer",
                    "Country",
                    "Document",
                    "Submitted",
                    "Status",
                    "",
                  ].map((label) => (
                    <th
                      key={label}
                      className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {cases.map((kycCase) => (
                  <tr
                    key={kycCase.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-950">
                        {kycCase.customer.fullName}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {kycCase.customer.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-700">
                      {kycCase.customer.countryCode}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-700">
                      {kycCase.identityDocumentType
                        ?.replaceAll("_", " ") ??
                        "Not available"}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatDate(
                        kycCase.submittedAt,
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <KycStatusBadge
                        status={kycCase.status}
                        compact
                      />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/kyc/${kycCase.id}`}
                        className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-slate-100 lg:hidden">
            {cases.map((kycCase) => (
              <article
                key={kycCase.id}
                className="p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-slate-950">
                      {kycCase.customer.fullName}
                    </h3>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {kycCase.customer.email}
                    </p>
                  </div>
                  <KycStatusBadge
                    status={kycCase.status}
                    compact
                  />
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-slate-400">
                      Country
                    </dt>
                    <dd className="mt-1 font-semibold text-slate-700">
                      {kycCase.customer.countryCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">
                      Submitted
                    </dt>
                    <dd className="mt-1 font-semibold text-slate-700">
                      {formatDate(
                        kycCase.submittedAt,
                      )}
                    </dd>
                  </div>
                </dl>

                <Link
                  href={`/admin/kyc/${kycCase.id}`}
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-950 px-4 text-sm font-bold text-white"
                >
                  Review case
                </Link>
              </article>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Page {pagination.page} of{" "}
          {pagination.totalPages} ·{" "}
          {pagination.totalItems} case
          {pagination.totalItems === 1 ? "" : "s"}
        </p>

        <div className="flex items-center gap-2">
          <Link
            href={buildHref({
              page: Math.max(
                1,
                pagination.page - 1,
              ),
              search: initialSearch,
              status: initialStatus,
            })}
            aria-disabled={pagination.page <= 1}
            className={[
              "inline-flex min-h-10 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition",
              pagination.page <= 1
                ? "pointer-events-none border-slate-200 text-slate-300"
                : "border-slate-200 text-slate-700 hover:bg-slate-50",
            ].join(" ")}
          >
            <ChevronLeft
              className="size-4"
              aria-hidden="true"
            />
            Previous
          </Link>

          <Link
            href={buildHref({
              page: Math.min(
                pagination.totalPages,
                pagination.page + 1,
              ),
              search: initialSearch,
              status: initialStatus,
            })}
            aria-disabled={
              pagination.page >=
              pagination.totalPages
            }
            className={[
              "inline-flex min-h-10 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition",
              pagination.page >=
              pagination.totalPages
                ? "pointer-events-none border-slate-200 text-slate-300"
                : "border-slate-200 text-slate-700 hover:bg-slate-50",
            ].join(" ")}
          >
            Next
            <ChevronRight
              className="size-4"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

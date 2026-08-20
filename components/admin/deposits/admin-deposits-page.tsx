"use client";

import type { TransactionStatus } from "@prisma/client";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  AdminDepositDetails,
  AdminDepositListResult,
  AdminDepositMethod,
} from "@/lib/admin/deposits/types";

import AdminDepositDetailsPanel from "./admin-deposit-details";
import AdminDepositsFilters, {
  type AdminDepositFiltersValue,
} from "./admin-deposits-filters";
import AdminDepositsHeader from "./admin-deposits-header";
import AdminDepositsSummary from "./admin-deposits-summary";
import AdminDepositsTable from "./admin-deposits-table";

const EMPTY_RESULT: AdminDepositListResult = {
  items: [],
  pagination: {
    page: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  },
  summary: {
    total: 0,
    awaitingReview: 0,
    completed: 0,
    failed: 0,
    cancelled: 0,
  },
};

export default function AdminDepositsPage() {
  const [filters, setFilters] =
    useState<AdminDepositFiltersValue>({
      search: "",
      status: "",
      method: "",
    });

  const [page, setPage] = useState(1);
  const [result, setResult] =
    useState<AdminDepositListResult>(
      EMPTY_RESULT,
    );
  const [loading, setLoading] =
    useState(true);
  const [error, setError] =
    useState("");

  const [selectedDepositId, setSelectedDepositId] =
    useState<string | null>(null);
  const [selectedDeposit, setSelectedDeposit] =
    useState<AdminDepositDetails | null>(null);
  const [detailsLoading, setDetailsLoading] =
    useState(false);
  const [detailsError, setDetailsError] =
    useState("");

  const queryString = useMemo(() => {
    const params =
      new URLSearchParams();

    params.set("page", String(page));
    params.set("pageSize", "20");

    if (filters.search.trim()) {
      params.set(
        "search",
        filters.search.trim(),
      );
    }

    if (filters.status) {
      params.set(
        "status",
        filters.status,
      );
    }

    if (filters.method) {
      params.set(
        "method",
        filters.method,
      );
    }

    return params.toString();
  }, [filters, page]);

  const loadDeposits = useCallback(
    async (): Promise<void> => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/admin/deposits?${queryString}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          },
        );

        const payload =
          (await response.json()) as {
            success?: boolean;
            data?: AdminDepositListResult;
            error?: {
              message?: string;
            };
          };

        if (
          !response.ok ||
          !payload.success ||
          !payload.data
        ) {
          throw new Error(
            payload.error?.message ??
              "Unable to load deposit requests.",
          );
        }

        setResult(payload.data);
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Unable to load deposit requests.",
        );
      } finally {
        setLoading(false);
      }
    },
    [queryString],
  );

  const loadDepositDetails = useCallback(
    async (
      depositId: string,
    ): Promise<void> => {
      setDetailsLoading(true);
      setDetailsError("");

      try {
        const response = await fetch(
          `/api/admin/deposits/${encodeURIComponent(
            depositId,
          )}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          },
        );

        const payload =
          (await response.json()) as {
            success?: boolean;
            data?: AdminDepositDetails;
            error?: {
              message?: string;
            };
          };

        if (
          !response.ok ||
          !payload.success ||
          !payload.data
        ) {
          throw new Error(
            payload.error?.message ??
              "Unable to load deposit details.",
          );
        }

        setSelectedDeposit(
          payload.data,
        );
      } catch (caughtError) {
        setDetailsError(
          caughtError instanceof Error
            ? caughtError.message
            : "Unable to load deposit details.",
        );
      } finally {
        setDetailsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        void loadDeposits();
      },
      filters.search ? 350 : 0,
    );

    return () =>
      window.clearTimeout(timer);
  }, [loadDeposits, filters.search]);

  function updateFilters(
    next: AdminDepositFiltersValue,
  ) {
    setPage(1);
    setFilters(next);
  }

  async function refreshSelected(): Promise<void> {
    await Promise.all([
      loadDeposits(),
      selectedDepositId
        ? loadDepositDetails(
            selectedDepositId,
          )
        : Promise.resolve(),
    ]);
  }

  function openDeposit(
    depositId: string,
  ) {
    setSelectedDepositId(depositId);
    setSelectedDeposit(null);
    void loadDepositDetails(depositId);
  }

  return (
    <div className="min-h-full bg-slate-50">
      <AdminDepositsHeader
        totalItems={
          result.pagination.totalItems
        }
        loading={loading}
        onRefresh={() =>
          void loadDeposits()
        }
      />

      <div className="space-y-4 p-4 sm:p-5 lg:p-6">
        <AdminDepositsSummary
          summary={result.summary}
        />

        <AdminDepositsFilters
          value={filters}
          onChange={updateFilters}
        />

        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
            {error}
          </div>
        ) : null}

        <AdminDepositsTable
          items={result.items}
          loading={loading}
          onOpen={openDeposit}
        />

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-slate-500">
            Page {result.pagination.page} of{" "}
            {result.pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setPage((value) =>
                  Math.max(1, value - 1),
                )
              }
              disabled={
                !result.pagination
                  .hasPreviousPage ||
                loading
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={() =>
                setPage((value) =>
                  value + 1,
                )
              }
              disabled={
                !result.pagination
                  .hasNextPage ||
                loading
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <AdminDepositDetailsPanel
        open={Boolean(selectedDepositId)}
        loading={detailsLoading}
        deposit={selectedDeposit}
        error={detailsError}
        onClose={() => {
          setSelectedDepositId(null);
          setSelectedDeposit(null);
          setDetailsError("");
        }}
        onRefresh={refreshSelected}
      />
    </div>
  );
}

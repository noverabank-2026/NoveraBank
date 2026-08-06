"use client";

import {
  BadgeCheck,
  Banknote,
  CircleDollarSign,
  Clock3,
  FileQuestion,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import LoanDetailsModal, {
  type LoanAdminAction,
} from "@/components/admin/loans/loan-details-modal";
import LoanSummaryCard from "@/components/admin/loans/loan-summary-card";
import LoanTable, {
  type AdminLoanTableItem,
} from "@/components/admin/loans/loan-table";

type AdminLoansSummary = {
  total: number;
  submitted: number;
  underReview: number;
  informationRequired: number;
  approved: number;
  rejected: number;
};

type AdminLoansPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type AdminLoansResponse = {
  success: boolean;
  loans?: AdminLoanTableItem[];
  summary?: AdminLoansSummary;
  pagination?: AdminLoansPagination;
  message?: string;
  code?: string;
};

type AdminLoanActionInput = {
  loanId: string;
  action: LoanAdminAction;
  approvedAmount?: string;
  annualInterestRate?: string;
  termMonths?: number;
  reason?: string;
  message?: string;
};

const EMPTY_SUMMARY: AdminLoansSummary = {
  total: 0,
  submitted: 0,
  underReview: 0,
  informationRequired: 0,
  approved: 0,
  rejected: 0,
};

function normalizeLoan(
  loan: AdminLoanTableItem,
): AdminLoanTableItem {
  return {
    ...loan,
    reference: loan.reference || loan.publicId,
    customerName:
      loan.customerName || "Unknown customer",
    customerEmail:
      loan.customerEmail || "Email unavailable",
    requestedAmount:
      loan.requestedAmount || "0",
    currency: loan.currency || "EUR",
    termMonths:
      Number.isFinite(loan.termMonths)
        ? loan.termMonths
        : 0,
    submittedAt:
      loan.submittedAt ||
      new Date(0).toISOString(),
    updatedAt:
      loan.updatedAt ||
      loan.submittedAt ||
      new Date(0).toISOString(),
  };
}

export default function AdminLoansPage() {
  const [loans, setLoans] =
    useState<AdminLoanTableItem[]>([]);
  const [summary, setSummary] =
    useState<AdminLoansSummary>(EMPTY_SUMMARY);
  const [pagination, setPagination] =
    useState<AdminLoansPagination>({
      page: 1,
      limit: 100,
      total: 0,
      totalPages: 1,
    });

  const [selectedLoan, setSelectedLoan] =
    useState<AdminLoanTableItem | null>(null);
  const [modalOpen, setModalOpen] =
    useState(false);

  const [loading, setLoading] =
    useState(true);
  const [refreshing, setRefreshing] =
    useState(false);
  const [actionBusy, setActionBusy] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);
  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  const loadLoans = useCallback(
    async ({
      silent = false,
    }: {
      silent?: boolean;
    } = {}) => {
      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const response = await fetch(
          "/api/admin/loans?limit=100&page=1",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          },
        );

        const payload =
          (await response
            .json()
            .catch(() => null)) as
            | AdminLoansResponse
            | null;

        if (
          !response.ok ||
          !payload?.success
        ) {
          throw new Error(
            payload?.message ||
              "Loan applications could not be loaded.",
          );
        }

        setLoans(
          (payload.loans ?? []).map(
            normalizeLoan,
          ),
        );
        setSummary(
          payload.summary ??
            EMPTY_SUMMARY,
        );
        setPagination(
          payload.pagination ?? {
            page: 1,
            limit: 100,
            total:
              payload.loans?.length ??
              0,
            totalPages: 1,
          },
        );
      } catch (loadError) {
        console.error(
          "[ADMIN_LOANS_PAGE_LOAD_ERROR]",
          loadError,
        );

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Loan applications could not be loaded.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadLoans();
  }, [loadLoans]);

  useEffect(() => {
    if (!successMessage) {
      return;
    }

    const timeout = window.setTimeout(
      () => {
        setSuccessMessage(null);
      },
      5_000,
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [successMessage]);

  const pendingCount = useMemo(
    () =>
      summary.submitted +
      summary.underReview +
      summary.informationRequired,
    [
      summary.submitted,
      summary.underReview,
      summary.informationRequired,
    ],
  );

  function openLoanDetails(
    loan: AdminLoanTableItem,
  ) {
    setSelectedLoan(loan);
    setModalOpen(true);
    setError(null);
    setSuccessMessage(null);
  }

  function closeLoanDetails() {
    if (actionBusy) {
      return;
    }

    setModalOpen(false);
    setSelectedLoan(null);
  }

  async function handleLoanAction(
    input: AdminLoanActionInput,
  ) {
    try {
      setActionBusy(true);
      setError(null);
      setSuccessMessage(null);

      const body =
        input.action === "APPROVE"
          ? {
              action: "APPROVE",
              approvedAmount:
                input.approvedAmount,
              annualInterestRate:
                input.annualInterestRate,
              termMonths:
                input.termMonths,
            }
          : input.action === "REJECT"
            ? {
                action: "REJECT",
                reason: input.reason,
              }
            : input.action ===
                "REQUEST_INFORMATION"
              ? {
                  action:
                    "REQUEST_INFORMATION",
                  message:
                    input.message,
                }
              : {
                  action: "FUND",
                };

      const response = await fetch(
        `/api/admin/loans/${encodeURIComponent(
          input.loanId,
        )}/action`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
            Accept:
              "application/json",
          },
          body: JSON.stringify(body),
        },
      );

      const payload = (await response
        .json()
        .catch(() => null)) as
        | {
            success?: boolean;
            message?: string;
            code?: string;
          }
        | null;

      if (
        !response.ok ||
        !payload?.success
      ) {
        throw new Error(
          payload?.message ||
            "The loan action could not be completed.",
        );
      }

      setSuccessMessage(
        payload.message ||
          "The loan application was updated successfully.",
      );

      setModalOpen(false);
      setSelectedLoan(null);

      await loadLoans({
        silent: true,
      });
    } catch (actionError) {
      console.error(
        "[ADMIN_LOANS_PAGE_ACTION_ERROR]",
        actionError,
      );

      setError(
        actionError instanceof Error
          ? actionError.message
          : "The loan action could not be completed.",
      );
    } finally {
      setActionBusy(false);
    }
  }

  return (
    <main className="min-h-full w-full bg-slate-50/70">
      <div className="w-full px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Banknote
                  className="size-5"
                  aria-hidden="true"
                />
              </span>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
                  Lending operations
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  Loan Management
                </h1>
              </div>
            </div>

            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
              Review customer applications,
              approve eligible loans, request
              additional information, reject
              applications and manage approved
              funding.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              void loadLoans({
                silent: true,
              })
            }
            disabled={refreshing}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 lg:self-auto"
          >
            <RefreshCw
              className={[
                "size-4",
                refreshing
                  ? "animate-spin"
                  : "",
              ].join(" ")}
              aria-hidden="true"
            />
            {refreshing
              ? "Refreshing..."
              : "Refresh"}
          </button>
        </header>

        {error ? (
          <section
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-4 text-rose-800"
          >
            <XCircle
              className="mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-semibold">
                Action required
              </p>
              <p className="mt-1 text-sm leading-6">
                {error}
              </p>
            </div>
          </section>
        ) : null}

        {successMessage ? (
          <section
            role="status"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-emerald-800"
          >
            <ShieldCheck
              className="mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-semibold">
                Operation completed
              </p>
              <p className="mt-1 text-sm leading-6">
                {successMessage}
              </p>
            </div>
          </section>
        ) : null}

        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          <LoanSummaryCard
            title="Total applications"
            value={summary.total}
            description={`${pagination.total} applications currently available`}
            icon={CircleDollarSign}
            tone="violet"
            loading={loading}
          />

          <LoanSummaryCard
            title="Pending review"
            value={pendingCount}
            description="Applications requiring an administrative decision"
            icon={Clock3}
            tone="amber"
            loading={loading}
          />

          <LoanSummaryCard
            title="Submitted"
            value={summary.submitted}
            description="New applications awaiting review"
            icon={Banknote}
            tone="blue"
            loading={loading}
          />

          <LoanSummaryCard
            title="Information required"
            value={
              summary.informationRequired
            }
            description="Customers must provide additional information"
            icon={FileQuestion}
            tone="amber"
            loading={loading}
          />

          <LoanSummaryCard
            title="Approved"
            value={summary.approved}
            description="Applications approved by an administrator"
            icon={BadgeCheck}
            tone="emerald"
            loading={loading}
          />

          <LoanSummaryCard
            title="Rejected"
            value={summary.rejected}
            description="Applications that were not approved"
            icon={XCircle}
            tone="rose"
            loading={loading}
          />
        </section>

        <section className="mt-6">
          <LoanTable
            loans={loans}
            loading={loading}
            emptyMessage="No loan applications are available."
            pageSize={10}
            onViewLoan={
              openLoanDetails
            }
          />
        </section>
      </div>

      <LoanDetailsModal
        loan={selectedLoan}
        open={modalOpen}
        busy={actionBusy}
        onClose={closeLoanDetails}
        onAction={
          handleLoanAction
        }
      />
    </main>
  );
}
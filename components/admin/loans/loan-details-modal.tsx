"use client";

import {
  AlertTriangle,
  Banknote,
  CalendarDays,
  CheckCircle2,
  CircleX,
  Clock3,
  FileQuestion,
  Mail,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import type {
  AdminLoanTableItem,
} from "@/components/admin/loans/loan-table";

export type LoanAdminAction =
  | "APPROVE"
  | "REJECT"
  | "FUND"
  | "REQUEST_INFORMATION";

export type LoanDetailsModalProps = {
  loan: AdminLoanTableItem | null;
  open: boolean;
  busy?: boolean;
  onClose: () => void;
  onAction: (input: {
    loanId: string;
    action: LoanAdminAction;
    approvedAmount?: string;
    annualInterestRate?: string;
    termMonths?: number;
    reason?: string;
    message?: string;
  }) => Promise<void> | void;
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
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatStatus(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

export default function LoanDetailsModal({
  loan,
  open,
  busy = false,
  onClose,
  onAction,
}: LoanDetailsModalProps) {
  const [action, setAction] =
    useState<LoanAdminAction | null>(null);
  const [approvedAmount, setApprovedAmount] = useState("");
  const [annualInterestRate, setAnnualInterestRate] =
    useState("5.00");
  const [termMonths, setTermMonths] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [validationError, setValidationError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!open || !loan) {
      return;
    }

    setAction(null);
    setApprovedAmount(
      loan.approvedAmount ?? loan.requestedAmount,
    );
    setAnnualInterestRate("5.00");
    setTermMonths(String(loan.termMonths));
    setReason("");
    setMessage("");
    setValidationError(null);
  }, [open, loan]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, busy, onClose]);

  const canFund = useMemo(
    () => loan?.status === "APPROVED",
    [loan],
  );

  if (!open || !loan) {
    return null;
  }

  async function submitAction() {
    if (!action || !loan) {
      return;
    }

    setValidationError(null);

    if (action === "APPROVE") {
      const normalizedApprovedAmount = approvedAmount
        .trim()
        .replace(/\s+/g, "")
        .replace(",", ".");

      const normalizedInterestRate = annualInterestRate
        .trim()
        .replace(/\s+/g, "")
        .replace(",", ".");

      const normalizedTermMonths = termMonths.trim();

      const amount = Number(normalizedApprovedAmount);
      const interest = Number(normalizedInterestRate);
      const duration = Number(normalizedTermMonths);

      if (
        normalizedApprovedAmount.length === 0 ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        setValidationError("Enter a valid approved amount.");
        return;
      }

      if (
        normalizedInterestRate.length === 0 ||
        !Number.isFinite(interest) ||
        interest < 0 ||
        interest > 100
      ) {
        setValidationError(
          "Enter an annual interest rate between 0 and 100.",
        );
        return;
      }

      if (
        normalizedTermMonths.length === 0 ||
        !Number.isInteger(duration) ||
        duration <= 0 ||
        duration > 360
      ) {
        setValidationError(
          "Enter a repayment term between 1 and 360 months.",
        );
        return;
      }

      setApprovedAmount(normalizedApprovedAmount);
      setAnnualInterestRate(normalizedInterestRate);
      setTermMonths(normalizedTermMonths);
    }

    if (action === "REJECT" && reason.trim().length < 3) {
      setValidationError("Enter a clear rejection reason.");
      return;
    }

    if (
      action === "REQUEST_INFORMATION" &&
      message.trim().length < 3
    ) {
      setValidationError(
        "Enter the information required from the customer.",
      );
      return;
    }

    await onAction({
      loanId: loan.id,
      action,
      approvedAmount:
        action === "APPROVE"
          ? approvedAmount
              .trim()
              .replace(/\s+/g, "")
              .replace(",", ".")
          : undefined,
      annualInterestRate:
        action === "APPROVE"
          ? annualInterestRate
              .trim()
              .replace(/\s+/g, "")
              .replace(",", ".")
          : undefined,
      termMonths:
        action === "APPROVE"
          ? Number(termMonths.trim())
          : undefined,
      reason: action === "REJECT" ? reason.trim() : undefined,
      message:
        action === "REQUEST_INFORMATION"
          ? message.trim()
          : undefined,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="loan-details-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <button
        type="button"
        aria-label="Close loan details"
        onClick={() => {
          if (!busy) {
            onClose();
          }
        }}
        className="absolute inset-0 cursor-default"
      />

      <section className="relative z-10 flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
              Loan application
            </p>
            <h2
              id="loan-details-title"
              className="mt-1 text-xl font-bold text-slate-950"
            >
              {loan.reference}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Submitted {formatDate(loan.submittedAt)}
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X className="size-5" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </header>

        <div className="overflow-y-auto px-5 py-6 sm:px-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <UserRound className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Customer
                  </p>
                  <p className="mt-1 font-bold text-slate-900">
                    {loan.customerName}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                <Mail className="size-4" />
                <span className="break-all">{loan.customerEmail}</span>
              </div>
            </article>

            <article className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Banknote className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Requested amount
                  </p>
                  <p className="mt-1 font-bold text-slate-900">
                    {formatCurrency(
                      loan.requestedAmount,
                      loan.currency,
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays className="size-4" />
                <span>{loan.termMonths} months</span>
              </div>
            </article>
          </div>

          <dl className="mt-5 grid gap-4 rounded-2xl bg-slate-50 p-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Current status
              </dt>
              <dd className="mt-1 font-bold text-slate-900">
                {formatStatus(loan.status)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Last update
              </dt>
              <dd className="mt-1 font-bold text-slate-900">
                {formatDate(loan.updatedAt)}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Purpose
              </dt>
              <dd className="mt-1 text-sm leading-6 text-slate-700">
                {loan.purpose || "No purpose was provided."}
              </dd>
            </div>
          </dl>

          <section className="mt-6">
            <h3 className="font-bold text-slate-950">
              Administrative action
            </h3>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setValidationError(null);
                  setAction("APPROVE");
                  if (!annualInterestRate.trim()) {
                    setAnnualInterestRate("5.00");
                  }
                }}
                className={[
                  "flex min-h-12 items-center gap-3 rounded-xl border px-4 text-left text-sm font-semibold transition",
                  action === "APPROVE"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 hover:bg-slate-50",
                ].join(" ")}
              >
                <CheckCircle2 className="size-5 text-emerald-600" />
                Approve loan
              </button>

              <button
                type="button"
                disabled={busy || !canFund}
                onClick={() => {
                  setValidationError(null);
                  setAction("FUND");
                }}
                className={[
                  "flex min-h-12 items-center gap-3 rounded-xl border px-4 text-left text-sm font-semibold transition",
                  action === "FUND"
                    ? "border-violet-300 bg-violet-50 text-violet-800"
                    : "border-slate-200 hover:bg-slate-50",
                  !canFund ? "cursor-not-allowed opacity-45" : "",
                ].join(" ")}
              >
                <Banknote className="size-5 text-violet-600" />
                Fund approved loan
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setValidationError(null);
                  setAction("REQUEST_INFORMATION");
                }}
                className={[
                  "flex min-h-12 items-center gap-3 rounded-xl border px-4 text-left text-sm font-semibold transition",
                  action === "REQUEST_INFORMATION"
                    ? "border-amber-300 bg-amber-50 text-amber-800"
                    : "border-slate-200 hover:bg-slate-50",
                ].join(" ")}
              >
                <FileQuestion className="size-5 text-amber-600" />
                Request information
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setValidationError(null);
                  setAction("REJECT");
                }}
                className={[
                  "flex min-h-12 items-center gap-3 rounded-xl border px-4 text-left text-sm font-semibold transition",
                  action === "REJECT"
                    ? "border-rose-300 bg-rose-50 text-rose-800"
                    : "border-slate-200 hover:bg-slate-50",
                ].join(" ")}
              >
                <CircleX className="size-5 text-rose-600" />
                Reject loan
              </button>
            </div>
          </section>

          {action === "APPROVE" ? (
            <div className="mt-5 grid gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:grid-cols-3">
              <label>
                <span className="text-xs font-semibold text-slate-700">
                  Approved amount
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={approvedAmount}
                  onChange={(event) => {
                    setApprovedAmount(event.target.value);
                    setValidationError(null);
                  }}
                  className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </label>

              <label>
                <span className="text-xs font-semibold text-slate-700">
                  Annual interest rate (%)
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={annualInterestRate}
                  onChange={(event) => {
                    setAnnualInterestRate(event.target.value);
                    setValidationError(null);
                  }}
                  className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </label>

              <label>
                <span className="text-xs font-semibold text-slate-700">
                  Term (months)
                </span>
                <input
                  type="number"
                  min="1"
                  value={termMonths}
                  onChange={(event) => {
                    setTermMonths(event.target.value);
                    setValidationError(null);
                  }}
                  className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </label>
            </div>
          ) : null}

          {action === "REJECT" ? (
            <label className="mt-5 block rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
              <span className="text-sm font-semibold text-slate-800">
                Rejection reason
              </span>
              <textarea
                rows={4}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain why this loan cannot be approved."
                className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              />
            </label>
          ) : null}

          {action === "REQUEST_INFORMATION" ? (
            <label className="mt-5 block rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
              <span className="text-sm font-semibold text-slate-800">
                Information required
              </span>
              <textarea
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Describe the documents or information the customer must provide."
                className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100"
              />
            </label>
          ) : null}

          {action === "FUND" ? (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-violet-200 bg-violet-50 p-5">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-violet-700" />
              <div>
                <p className="font-semibold text-violet-950">
                  Confirm loan funding
                </p>
                <p className="mt-1 text-sm leading-6 text-violet-800">
                  This action should credit the customer account and
                  create the related banking transaction. It must only
                  be performed once.
                </p>
              </div>
            </div>
          ) : null}

          {validationError ? (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {validationError}
            </p>
          ) : null}
        </div>

        <footer className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Close
          </button>

          <button
            type="button"
            disabled={!action || busy}
            onClick={() => void submitAction()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <>
                <Clock3 className="size-4 animate-spin" />
                Processing...
              </>
            ) : (
              "Confirm action"
            )}
          </button>
        </footer>
      </section>
    </div>
  );
}
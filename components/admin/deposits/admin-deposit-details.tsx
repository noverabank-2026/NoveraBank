"use client";

import {
  LoaderCircle,
  X,
} from "lucide-react";

import type {
  AdminDepositDetails,
} from "@/lib/admin/deposits/types";

import AdminDepositAccountCard from "./admin-deposit-account-card";
import AdminDepositActions from "./admin-deposit-actions";
import AdminDepositCustomerCard from "./admin-deposit-customer-card";
import AdminDepositPaymentCard from "./admin-deposit-payment-card";
import AdminDepositProofCard from "./admin-deposit-proof-card";
import AdminDepositStatusBadge from "./admin-deposit-status-badge";

type AdminDepositDetailsProps = {
  open: boolean;
  loading: boolean;
  deposit: AdminDepositDetails | null;
  error: string;
  onClose: () => void;
  onRefresh: () => Promise<void>;
};

export default function AdminDepositDetailsPanel({
  open,
  loading,
  deposit,
  error,
  onClose,
  onRefresh,
}: AdminDepositDetailsProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/50 backdrop-blur-sm">
      <div className="ml-auto flex h-full w-full max-w-[760px] flex-col bg-slate-50 shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-violet-600">
              Deposit review
            </p>
            <h2 className="mt-1 text-xl font-extrabold tracking-[-0.03em] text-slate-950">
              {deposit?.reference ?? "Loading deposit…"}
            </h2>

            {deposit ? (
              <div className="mt-2">
                <AdminDepositStatusBadge status={deposit.status} />
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          {loading ? (
            <div className="flex min-h-72 items-center justify-center">
              <div className="text-center">
                <LoaderCircle
                  aria-hidden="true"
                  className="mx-auto size-8 animate-spin text-violet-700"
                />
                <p className="mt-3 text-sm font-semibold text-slate-500">
                  Loading deposit details…
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-semibold text-rose-700">
              {error}
            </div>
          ) : deposit ? (
            <div className="space-y-4">
              <AdminDepositPaymentCard deposit={deposit} />
              <AdminDepositProofCard
                depositId={deposit.id}
                proof={deposit.proof}
              />

              <div className="grid gap-4 lg:grid-cols-2">
                <AdminDepositCustomerCard customer={deposit.customer} />
                <AdminDepositAccountCard account={deposit.account} />
              </div>

              <AdminDepositActions
                depositId={deposit.id}
                depositReference={deposit.reference}
                status={deposit.status}
                onActionCompleted={onRefresh}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

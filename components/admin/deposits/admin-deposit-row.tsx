"use client";

import {
  Eye,
  FileCheck2,
  FileX2,
} from "lucide-react";

import type {
  AdminDepositListItem,
} from "@/lib/admin/deposits/types";

import AdminDepositStatusBadge from "./admin-deposit-status-badge";

type AdminDepositRowProps = {
  deposit: AdminDepositListItem;
  onOpen: (depositId: string) => void;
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

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminDepositRow({
  deposit,
  onOpen,
}: AdminDepositRowProps) {
  const hasProof =
    deposit.proof.status !== "NOT_UPLOADED" &&
    Boolean(deposit.proof.storagePath);

  return (
    <tr className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70">
      <td className="px-4 py-4 align-top">
        <p className="text-sm font-extrabold text-slate-900">
          {deposit.reference}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {formatDate(deposit.createdAt)}
        </p>
      </td>

      <td className="px-4 py-4 align-top">
        <p className="text-sm font-bold text-slate-900">
          {deposit.customer.fullName}
        </p>
        <p className="mt-1 max-w-[220px] truncate text-xs text-slate-500">
          {deposit.customer.email}
        </p>
      </td>

      <td className="px-4 py-4 align-top">
        <p className="text-sm font-bold text-slate-800">
          {deposit.paymentMethod.displayName ??
            deposit.paymentMethod.method.replaceAll("_", " ")}
        </p>
      </td>

      <td className="px-4 py-4 text-right align-top">
        <p className="text-sm font-extrabold text-slate-950">
          {formatMoney(deposit.amount, deposit.currency)}
        </p>
      </td>

      <td className="px-4 py-4 align-top">
        <span
          className={[
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
            hasProof
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600",
          ].join(" ")}
        >
          {hasProof ? (
            <FileCheck2 aria-hidden="true" className="size-3.5" />
          ) : (
            <FileX2 aria-hidden="true" className="size-3.5" />
          )}
          {hasProof ? "Uploaded" : "Missing"}
        </span>
      </td>

      <td className="px-4 py-4 align-top">
        <AdminDepositStatusBadge status={deposit.status} />
      </td>

      <td className="px-4 py-4 text-right align-top">
        <button
          type="button"
          onClick={() => onOpen(deposit.id)}
          className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 shadow-sm transition hover:border-violet-300 hover:text-violet-700"
        >
          <Eye aria-hidden="true" className="size-4" />
          Review
        </button>
      </td>
    </tr>
  );
}

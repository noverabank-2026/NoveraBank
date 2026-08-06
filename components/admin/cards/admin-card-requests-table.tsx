"use client";

import { CreditCard } from "lucide-react";

import type { AdminCardRequestListItem } from "@/lib/admin/cards/types";

import AdminCardRequestRow from "./admin-card-request-row";

interface AdminCardRequestsTableProps {
  requests: AdminCardRequestListItem[];
  onOpen: (requestId: string) => void;
}

export default function AdminCardRequestsTable({
  requests,
  onOpen,
}: AdminCardRequestsTableProps) {
  if (requests.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <CreditCard className="size-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-950">
          No card requests found
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Try changing the search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-4 font-semibold">
                Customer
              </th>
              <th className="px-5 py-4 font-semibold">
                Delivery
              </th>
              <th className="px-5 py-4 font-semibold">
                Request status
              </th>
              <th className="px-5 py-4 font-semibold">
                Delivery status
              </th>
              <th className="px-5 py-4 font-semibold">
                Requested
              </th>
              <th className="px-5 py-4" />
            </tr>
          </thead>

          <tbody>
            {requests.map((request) => (
              <AdminCardRequestRow
                key={request.id}
                request={request}
                onOpen={onOpen}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

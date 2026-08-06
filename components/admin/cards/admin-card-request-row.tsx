"use client";

import { ChevronRight, MapPin } from "lucide-react";

import type { AdminCardRequestListItem } from "@/lib/admin/cards/types";

import AdminCardStatusBadge from "./admin-card-status-badge";

interface AdminCardRequestRowProps {
  request: AdminCardRequestListItem;
  onOpen: (requestId: string) => void;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(
    "en",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(new Date(value));
}

export default function AdminCardRequestRow({
  request,
  onOpen,
}: AdminCardRequestRowProps) {
  return (
    <tr className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70">
      <td className="px-5 py-4">
        <div>
          <p className="font-semibold text-slate-950">
            {request.customer.fullName}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {request.customer.email}
          </p>
        </div>
      </td>

      <td className="px-5 py-4">
        <div className="flex items-start gap-2 text-sm text-slate-600">
          <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
          <span>
            {request.deliveryAddress.city},{" "}
            {request.deliveryAddress.countryCode}
          </span>
        </div>
      </td>

      <td className="px-5 py-4">
        <AdminCardStatusBadge
          status={request.status}
        />
      </td>

      <td className="px-5 py-4">
        <AdminCardStatusBadge
          status={request.deliveryStatus}
        />
      </td>

      <td className="px-5 py-4 text-sm text-slate-500">
        {formatDate(request.requestedAt)}
      </td>

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          onClick={() => onOpen(request.id)}
          className="inline-flex size-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          aria-label={`Open request for ${request.customer.fullName}`}
        >
          <ChevronRight className="size-5" />
        </button>
      </td>
    </tr>
  );
}

"use client";

import {
  ArrowLeft,
  CalendarDays,
} from "lucide-react";

import type { AdminCardRequestDetail } from "@/lib/admin/cards/types";

import AdminCardCustomerCard from "./admin-card-customer-card";
import AdminCardDeliveryCard from "./admin-card-delivery-card";
import AdminCardProductionCard from "./admin-card-production-card";
import AdminCardRequestActions from "./admin-card-request-actions";
import AdminCardStatusBadge from "./admin-card-status-badge";

interface AdminCardRequestDetailsProps {
  request: AdminCardRequestDetail;
  onBack: () => void;
  onUpdated: (
    request: AdminCardRequestDetail,
  ) => void;
}

export default function AdminCardRequestDetails({
  request,
  onBack,
  onUpdated,
}: AdminCardRequestDetailsProps) {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition hover:bg-slate-200"
            aria-label="Back to card requests"
          >
            <ArrowLeft className="size-5" />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-950">
                Card Request
              </h1>
              <AdminCardStatusBadge
                status={request.status}
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Request ID: {request.id}
            </p>
            <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
              <CalendarDays className="size-4" />
              Requested{" "}
              {new Intl.DateTimeFormat("en", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(
                new Date(request.requestedAt),
              )}
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-2">
        <AdminCardCustomerCard
          customer={request.customer}
        />
        <AdminCardDeliveryCard
          address={request.deliveryAddress}
        />
      </div>

      <AdminCardProductionCard
        request={request}
      />

      <AdminCardRequestActions
        request={request}
        onUpdated={onUpdated}
      />
    </div>
  );
}

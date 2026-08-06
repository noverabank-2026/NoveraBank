"use client";

import {
  Factory,
  PackageCheck,
  Truck,
} from "lucide-react";

import type { AdminCardRequestDetail } from "@/lib/admin/cards/types";

import AdminCardStatusBadge from "./admin-card-status-badge";

interface AdminCardProductionCardProps {
  request: AdminCardRequestDetail;
}

function valueOrDash(
  value: string | null,
): string {
  return value ?? "—";
}

export default function AdminCardProductionCard({
  request,
}: AdminCardProductionCardProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <Factory className="size-5" />
        </div>
        <div>
          <h2 className="font-semibold text-slate-950">
            Production & Shipping
          </h2>
          <p className="text-xs text-slate-500">
            Manufacturing and delivery tracking
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Manufacturer
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">
            {valueOrDash(request.manufacturer)}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Production center
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">
            {valueOrDash(request.productionCenter)}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Quality check
          </p>
          <div className="mt-1">
            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {request.qualityCheckStatus}
            </span>
          </div>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Delivery
          </p>
          <div className="mt-1">
            <AdminCardStatusBadge
              status={request.deliveryStatus}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <PackageCheck className="size-4 text-slate-400" />
          <div>
            <p className="text-xs text-slate-400">
              Tracking number
            </p>
            <p className="text-sm font-medium text-slate-900">
              {valueOrDash(request.trackingNumber)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Truck className="size-4 text-slate-400" />
          <div>
            <p className="text-xs text-slate-400">
              Carrier
            </p>
            <p className="text-sm font-medium text-slate-900">
              {valueOrDash(request.carrier)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import {
  CheckCircle2,
  MapPin,
} from "lucide-react";

import type { AdminCardDeliveryAddress } from "@/lib/admin/cards/types";

interface AdminCardDeliveryCardProps {
  address: AdminCardDeliveryAddress;
}

export default function AdminCardDeliveryCard({
  address,
}: AdminCardDeliveryCardProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <MapPin className="size-5" />
        </div>
        <div>
          <h2 className="font-semibold text-slate-950">
            Delivery Address
          </h2>
          <p className="text-xs text-slate-500">
            Physical card shipping destination
          </p>
        </div>
      </div>

      <address className="mt-5 not-italic text-sm leading-6 text-slate-700">
        <p className="font-semibold text-slate-950">
          {address.line1}
        </p>
        {address.line2 ? (
          <p>{address.line2}</p>
        ) : null}
        <p>
          {address.postalCode} {address.city}
        </p>
        {address.stateRegion ? (
          <p>{address.stateRegion}</p>
        ) : null}
        <p>{address.countryCode}</p>
      </address>

      <div className="mt-4 flex items-center gap-2 text-xs font-semibold">
        <CheckCircle2
          className={`size-4 ${
            address.isVerified
              ? "text-emerald-600"
              : "text-amber-500"
          }`}
        />
        <span
          className={
            address.isVerified
              ? "text-emerald-700"
              : "text-amber-700"
          }
        >
          {address.isVerified
            ? "Verified address"
            : "Address not verified"}
        </span>
      </div>
    </section>
  );
}

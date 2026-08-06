"use client";

import {
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import type { AdminCardRequestCustomer } from "@/lib/admin/cards/types";

interface AdminCardCustomerCardProps {
  customer: AdminCardRequestCustomer;
}

export default function AdminCardCustomerCard({
  customer,
}: AdminCardCustomerCardProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <UserRound className="size-5" />
        </div>
        <div>
          <h2 className="font-semibold text-slate-950">
            Customer
          </h2>
          <p className="text-xs text-slate-500">
            Account and contact information
          </p>
        </div>
      </div>

      <dl className="mt-5 space-y-4">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Full name
          </dt>
          <dd className="mt-1 font-semibold text-slate-900">
            {customer.fullName}
          </dd>
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Mail className="size-4 text-slate-400" />
          <span>{customer.email}</span>
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Phone className="size-4 text-slate-400" />
          <span>{customer.phone ?? "No phone"}</span>
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          <ShieldCheck className="size-4 text-slate-400" />
          <span>
            Account status: {customer.status}
          </span>
        </div>
      </dl>
    </section>
  );
}

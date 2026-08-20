"use client";

import {
  Globe2,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";

import type {
  AdminDepositCustomer,
} from "@/lib/admin/deposits/types";

type AdminDepositCustomerCardProps = {
  customer: AdminDepositCustomer;
};

export default function AdminDepositCustomerCard({
  customer,
}: AdminDepositCustomerCardProps) {
  const rows = [
    {
      label: "Full name",
      value: customer.fullName,
      icon: UserRound,
    },
    {
      label: "Email",
      value: customer.email,
      icon: Mail,
    },
    {
      label: "Phone",
      value: customer.phone ?? "Not provided",
      icon: Phone,
    },
    {
      label: "Country",
      value: customer.countryCode ?? "Not provided",
      icon: Globe2,
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-extrabold text-slate-950">
        Customer information
      </h3>

      <div className="mt-4 space-y-3">
        {rows.map((row) => {
          const Icon = row.icon;

          return (
            <div
              key={row.label}
              className="flex items-start gap-3 rounded-xl bg-slate-50 p-3"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm">
                <Icon aria-hidden="true" className="size-4" />
              </span>

              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  {row.label}
                </p>
                <p className="mt-1 break-words text-sm font-bold text-slate-800">
                  {row.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

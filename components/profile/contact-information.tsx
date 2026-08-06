"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Mail,
  Pencil,
  Phone,
  ShieldAlert,
} from "lucide-react";

import type {
  ProfileIdentity,
} from "@/lib/profile/types";

type ContactInformationProps = {
  identity: ProfileIdentity;
  editHref?: string;
};

function VerificationBadge({
  verified,
}: {
  verified: boolean;
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        verified
          ? "bg-emerald-50 text-emerald-700"
          : "bg-amber-50 text-amber-700",
      ].join(" ")}
    >
      {verified ? (
        <BadgeCheck className="size-3.5" aria-hidden="true" />
      ) : (
        <ShieldAlert className="size-3.5" aria-hidden="true" />
      )}
      {verified ? "Verified" : "Not verified"}
    </span>
  );
}

export default function ContactInformation({
  identity,
  editHref = "/profile/edit-contact",
}: ContactInformationProps) {
  return (
    <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Contact information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage the email and phone number linked to your account.
          </p>
        </div>

        <Link
          href={editHref}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
        >
          <Pencil className="size-4" aria-hidden="true" />
          Edit
        </Link>
      </div>

      <div className="mt-5 space-y-3">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
              <Mail className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Email address
              </p>
              <p className="mt-1 break-all text-sm font-semibold text-slate-900">
                {identity.email}
              </p>
            </div>
          </div>
          <VerificationBadge verified={Boolean(identity.emailVerifiedAt)} />
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
              <Phone className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Phone number
              </p>
              <p className="mt-1 break-all text-sm font-semibold text-slate-900">
                {identity.phone ?? "Not provided"}
              </p>
            </div>
          </div>
          <VerificationBadge verified={Boolean(identity.phoneVerifiedAt)} />
        </div>
      </div>
    </section>
  );
}

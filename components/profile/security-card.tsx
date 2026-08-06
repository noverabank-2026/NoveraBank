"use client";

import Link from "next/link";
import {
  ChevronRight,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import type {
  ProfileSecuritySummary,
} from "@/lib/profile/types";

type SecurityCardProps = {
  security: ProfileSecuritySummary;
  changePasswordHref?: string;
  securityHref?: string;
};

function formatDate(value: string | null): string {
  if (!value) {
    return "Never";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
  }).format(date);
}

export default function SecurityCard({
  security,
  changePasswordHref = "/profile/change-password",
  securityHref = "/security",
}: SecurityCardProps) {
  return (
    <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-slate-950">
          Security
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Review your password and account protection settings.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <Link
          href={changePasswordHref}
          className="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-violet-200 hover:bg-violet-50/60"
        >
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
            <KeyRound className="size-4" aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900">
              Change password
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Last changed: {formatDate(security.passwordChangedAt)}
            </p>
          </div>

          <ChevronRight className="size-5 text-slate-400" aria-hidden="true" />
        </Link>

        <Link
          href={securityHref}
          className="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-violet-200 hover:bg-violet-50/60"
        >
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
            {security.twoFactorEnabled ? (
              <ShieldCheck className="size-4" aria-hidden="true" />
            ) : (
              <LockKeyhole className="size-4" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900">
              Two-factor authentication
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {security.twoFactorEnabled
                ? "Enabled for additional account protection."
                : "Not enabled. Add another security layer."}
            </p>
          </div>

          <span
            className={[
              "rounded-full px-2.5 py-1 text-xs font-semibold",
              security.twoFactorEnabled
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700",
            ].join(" ")}
          >
            {security.twoFactorEnabled ? "Enabled" : "Disabled"}
          </span>
        </Link>
      </div>
    </section>
  );
}

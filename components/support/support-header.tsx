"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Bell,
} from "lucide-react";

type SupportHeaderProps = {
  unreadNotifications?: number;
  backHref?: string;
};

export default function SupportHeader({
  unreadNotifications = 0,
  backHref = "/profile",
}: SupportHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4">
      <Link
        href={backHref}
        aria-label="Back"
        className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
      >
        <ArrowLeft
          className="size-5"
          aria-hidden="true"
        />
      </Link>

      <h1 className="text-xl font-bold tracking-tight text-slate-950">
        Support
      </h1>

      <Link
        href="/support/notifications"
        aria-label={
          unreadNotifications > 0
            ? `${unreadNotifications} unread support notifications`
            : "Support notifications"
        }
        className="relative inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
      >
        <Bell
          className="size-5"
          aria-hidden="true"
        />

        {unreadNotifications > 0 ? (
          <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadNotifications > 99
              ? "99+"
              : unreadNotifications}
          </span>
        ) : null}
      </Link>
    </header>
  );
}

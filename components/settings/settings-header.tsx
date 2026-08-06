"use client";

import Link from "next/link";
import {
  ArrowLeft,
} from "lucide-react";

type SettingsHeaderProps = {
  title: string;
  subtitle?: string;
  backHref?: string;
};

export default function SettingsHeader({
  title,
  subtitle,
  backHref = "/profile",
}: SettingsHeaderProps) {
  return (
    <header className="flex items-center gap-3">
      <Link
        href={backHref}
        aria-label="Go back"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
      >
        <ArrowLeft
          className="size-5"
          aria-hidden="true"
        />
      </Link>

      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
          Novera Bank
        </p>

        <h1 className="truncate text-2xl font-bold tracking-tight text-slate-950">
          {title}
        </h1>

        {subtitle ? (
          <p className="mt-1 text-sm leading-6 text-slate-500">
            {subtitle}
          </p>
        ) : null}
      </div>
    </header>
  );
}

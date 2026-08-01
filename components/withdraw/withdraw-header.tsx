"use client";

import Link from "next/link";
import { ArrowLeft, CircleHelp } from "lucide-react";

type WithdrawHeaderProps = {
  title: string;
  subtitle?: string;
  backHref?: string;
  helpHref?: string;
};

export default function WithdrawHeader({
  title,
  subtitle,
  backHref = "/dashboard",
  helpHref = "/help",
}: WithdrawHeaderProps) {
  return (
    <header className="grid grid-cols-[44px_1fr_44px] items-center gap-2">
      <Link
        href={backHref}
        aria-label="Go back"
        className="inline-flex size-11 items-center justify-center rounded-full text-slate-900 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        <ArrowLeft className="size-6" aria-hidden="true" />
      </Link>

      <div className="min-w-0 text-center">
        <h1 className="truncate text-[22px] font-bold tracking-tight text-slate-950">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">
            {subtitle}
          </p>
        ) : null}
      </div>

      <Link
        href={helpHref}
        aria-label="Open help"
        className="inline-flex size-11 items-center justify-center rounded-full text-slate-900 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        <CircleHelp className="size-6" aria-hidden="true" />
      </Link>
    </header>
  );
}

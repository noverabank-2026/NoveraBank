"use client";

import Link from "next/link";

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  actionHref?: string;
};

export default function SectionHeader({
  title,
  actionLabel,
  actionHref,
}: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-[20px] font-bold tracking-tight text-slate-950">
        {title}
      </h2>

      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="rounded-lg px-2 py-1 text-sm font-semibold text-violet-600 transition hover:bg-violet-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

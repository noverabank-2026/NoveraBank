"use client";

import Link from "next/link";
import {
  ChevronRight,
} from "lucide-react";
import type {
  LucideIcon,
} from "lucide-react";

type SettingsNavigationItemProps = {
  href: string;
  title: string;
  description?: string;
  icon: LucideIcon;
  destructive?: boolean;
  disabled?: boolean;
};

export default function SettingsNavigationItem({
  href,
  title,
  description,
  icon: Icon,
  destructive = false,
  disabled = false,
}: SettingsNavigationItemProps) {
  const content = (
    <>
      <span
        className={[
          "inline-flex size-10 shrink-0 items-center justify-center rounded-xl",
          destructive
            ? "bg-rose-50 text-rose-700"
            : "bg-violet-50 text-violet-700",
        ].join(" ")}
      >
        <Icon
          className="size-4"
          aria-hidden="true"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={[
            "block text-sm font-bold",
            destructive
              ? "text-rose-700"
              : "text-slate-900",
          ].join(" ")}
        >
          {title}
        </span>

        {description ? (
          <span className="mt-1 block text-xs leading-5 text-slate-500">
            {description}
          </span>
        ) : null}
      </span>

      <ChevronRight
        className="size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
        aria-hidden="true"
      />
    </>
  );

  if (disabled) {
    return (
      <div className="flex min-h-16 items-center gap-3 border-b border-slate-100 px-4 py-3 opacity-60 last:border-b-0">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={href}
      className="group flex min-h-16 items-center gap-3 border-b border-slate-100 px-4 py-3 transition hover:bg-slate-50 last:border-b-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-violet-100"
    >
      {content}
    </Link>
  );
}

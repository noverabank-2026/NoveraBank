"use client";

import type {
  LucideIcon,
} from "lucide-react";
import {
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

type QuickActionCardProps = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  accent?: "VIOLET" | "BLUE" | "GREEN" | "AMBER";
};

const ACCENTS = {
  VIOLET: {
    icon: "bg-violet-50 text-violet-700",
    border: "hover:border-violet-200",
  },
  BLUE: {
    icon: "bg-blue-50 text-blue-700",
    border: "hover:border-blue-200",
  },
  GREEN: {
    icon: "bg-emerald-50 text-emerald-700",
    border: "hover:border-emerald-200",
  },
  AMBER: {
    icon: "bg-amber-50 text-amber-700",
    border: "hover:border-amber-200",
  },
} as const;

export default function QuickActionCard({
  title,
  description,
  href,
  icon: Icon,
  accent = "VIOLET",
}: QuickActionCardProps) {
  const colors = ACCENTS[accent];

  return (
    <Link
      href={href}
      className={[
        "group rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2",
        colors.border,
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={[
            "inline-flex size-11 items-center justify-center rounded-2xl",
            colors.icon,
          ].join(" ")}
        >
          <Icon
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <ArrowUpRight
          className="size-4 text-slate-400 transition group-hover:text-slate-700"
          aria-hidden="true"
        />
      </div>

      <h3 className="mt-4 text-sm font-black text-slate-950">
        {title}
      </h3>

      <p className="mt-1 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </Link>
  );
}

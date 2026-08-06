"use client";

import Link from "next/link";
import {
  ArrowRight,
} from "lucide-react";
import type {
  LucideIcon,
} from "lucide-react";

type SupportActionCardProps = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  accent?: "violet" | "blue" | "green" | "orange";
  badge?: string;
  prominent?: boolean;
};

const accentStyles = {
  violet: {
    icon: "bg-violet-50 text-violet-700",
    badge: "bg-emerald-50 text-emerald-700",
  },
  blue: {
    icon: "bg-blue-50 text-blue-700",
    badge: "bg-blue-50 text-blue-700",
  },
  green: {
    icon: "bg-emerald-50 text-emerald-700",
    badge: "bg-emerald-50 text-emerald-700",
  },
  orange: {
    icon: "bg-orange-50 text-orange-700",
    badge: "bg-orange-50 text-orange-700",
  },
} as const;

export default function SupportActionCard({
  href,
  title,
  description,
  icon: Icon,
  accent = "violet",
  badge,
  prominent = false,
}: SupportActionCardProps) {
  const styles = accentStyles[accent];

  return (
    <Link
      href={href}
      className={[
        "group flex min-h-48 flex-col rounded-[22px] border bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100",
        prominent
          ? "border-violet-200 sm:col-span-2"
          : "border-slate-200 hover:border-violet-200",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-4">
        <span
          className={[
            "inline-flex size-11 items-center justify-center rounded-2xl",
            styles.icon,
          ].join(" ")}
        >
          <Icon
            className="size-5"
            aria-hidden="true"
          />
        </span>

        {badge ? (
          <span
            className={[
              "rounded-full px-2.5 py-1 text-xs font-bold",
              styles.badge,
            ].join(" ")}
          >
            {badge}
          </span>
        ) : null}
      </div>

      <div className="mt-5">
        <h3 className="text-base font-bold text-slate-950">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {description}
        </p>
      </div>

      <span className="mt-auto inline-flex size-9 items-center justify-center rounded-xl bg-slate-50 text-slate-500 transition group-hover:bg-violet-50 group-hover:text-violet-700">
        <ArrowRight
          className="size-4 transition group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

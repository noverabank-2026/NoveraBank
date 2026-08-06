"use client";

import type { LucideIcon } from "lucide-react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
} from "lucide-react";

export type LoanSummaryTrend =
  | {
      direction: "up" | "down";
      value: string;
      label?: string;
    }
  | {
      direction: "neutral";
      value?: string;
      label?: string;
    };

export type LoanSummaryCardProps = {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: LoanSummaryTrend;
  tone?: "violet" | "blue" | "emerald" | "amber" | "rose";
  loading?: boolean;
};

const toneClasses = {
  violet: {
    icon: "bg-violet-100 text-violet-700",
    ring: "ring-violet-100",
  },
  blue: {
    icon: "bg-blue-100 text-blue-700",
    ring: "ring-blue-100",
  },
  emerald: {
    icon: "bg-emerald-100 text-emerald-700",
    ring: "ring-emerald-100",
  },
  amber: {
    icon: "bg-amber-100 text-amber-700",
    ring: "ring-amber-100",
  },
  rose: {
    icon: "bg-rose-100 text-rose-700",
    ring: "ring-rose-100",
  },
} as const;

export default function LoanSummaryCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  tone = "violet",
  loading = false,
}: LoanSummaryCardProps) {
  const selectedTone = toneClasses[tone];

  if (loading) {
    return (
      <section
        aria-busy="true"
        aria-label={`${title} loading`}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="animate-pulse">
          <div className="h-11 w-11 rounded-xl bg-slate-100" />
          <div className="mt-5 h-4 w-28 rounded bg-slate-100" />
          <div className="mt-3 h-8 w-20 rounded bg-slate-200" />
          <div className="mt-4 h-3 w-40 rounded bg-slate-100" />
        </div>
      </section>
    );
  }

  const TrendIcon =
    trend?.direction === "up"
      ? ArrowUpRight
      : trend?.direction === "down"
        ? ArrowDownRight
        : Minus;

  const trendClassName =
    trend?.direction === "up"
      ? "text-emerald-600"
      : trend?.direction === "down"
        ? "text-rose-600"
        : "text-slate-500";

  return (
    <section
      className={[
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
        "ring-1",
        selectedTone.ring,
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-4">
        <span
          className={[
            "inline-flex size-11 shrink-0 items-center justify-center rounded-xl",
            selectedTone.icon,
          ].join(" ")}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>

        {trend ? (
          <span
            className={[
              "inline-flex items-center gap-1 text-xs font-semibold",
              trendClassName,
            ].join(" ")}
          >
            <TrendIcon className="size-4" aria-hidden="true" />
            {trend.value}
          </span>
        ) : null}
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
          {value}
        </p>
      </div>

      {description || trend?.label ? (
        <p className="mt-3 text-xs leading-5 text-slate-500">
          {trend?.label ?? description}
        </p>
      ) : null}
    </section>
  );
}

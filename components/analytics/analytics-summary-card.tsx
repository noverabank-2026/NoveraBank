"use client";

import type { LucideIcon } from "lucide-react";

type AnalyticsSummaryCardTone =
  | "primary"
  | "success"
  | "warning"
  | "neutral";

interface AnalyticsSummaryCardProps {
  title: string;
  value: string;
  description?: string;
  icon: LucideIcon;
  tone?: AnalyticsSummaryCardTone;
}

const toneClasses: Record<
  AnalyticsSummaryCardTone,
  {
    icon: string;
    accent: string;
  }
> = {
  primary: {
    icon: "bg-violet-100 text-violet-700",
    accent: "from-violet-500 to-indigo-500",
  },
  success: {
    icon: "bg-emerald-100 text-emerald-700",
    accent: "from-emerald-400 to-teal-500",
  },
  warning: {
    icon: "bg-amber-100 text-amber-700",
    accent: "from-amber-400 to-orange-500",
  },
  neutral: {
    icon: "bg-slate-100 text-slate-700",
    accent: "from-slate-300 to-slate-500",
  },
};

export default function AnalyticsSummaryCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "neutral",
}: AnalyticsSummaryCardProps) {
  const styles = toneClasses[tone];

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${styles.accent}`}
      />

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-950">
            {value}
          </p>

          {description ? (
            <p className="mt-2 text-xs leading-5 text-slate-500">
              {description}
            </p>
          ) : null}
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${styles.icon}`}
        >
          <Icon aria-hidden="true" className="h-5 w-5" />
        </div>
      </div>
    </article>
  );
}

export type {
  AnalyticsSummaryCardProps,
  AnalyticsSummaryCardTone,
};

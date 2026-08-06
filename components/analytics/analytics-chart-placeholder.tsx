"use client";

import { BarChart3, ShieldCheck } from "lucide-react";

interface AnalyticsChartPlaceholderProps {
  title?: string;
  description?: string;
}

export default function AnalyticsChartPlaceholder({
  title = "Financial overview",
  description = "Your account activity chart will appear here.",
}: AnalyticsChartPlaceholderProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-slate-950 sm:text-lg">
          {title}
        </h2>
        <p className="text-sm leading-6 text-slate-500">
          {description}
        </p>
      </div>

      <div className="mt-6 flex min-h-72 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
        <div className="max-w-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <BarChart3 aria-hidden="true" className="h-6 w-6" />
          </div>

          <p className="mt-4 text-sm font-semibold text-slate-800">
            Chart data is not available yet
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            This section intentionally displays no estimated or invented
            financial information.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-500 shadow-sm ring-1 ring-slate-200">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
            Live data only
          </div>
        </div>
      </div>
    </section>
  );
}

export type { AnalyticsChartPlaceholderProps };

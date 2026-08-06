"use client";

import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

interface AnalyticsEmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}

export default function AnalyticsEmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
  className = "",
}: AnalyticsEmptyStateProps) {
  return (
    <div
      className={`flex items-center justify-center px-5 py-10 text-center ${className}`}
    >
      <div className="max-w-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Icon aria-hidden="true" className="h-6 w-6" />
        </div>

        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>

        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    </div>
  );
}

export type { AnalyticsEmptyStateProps };

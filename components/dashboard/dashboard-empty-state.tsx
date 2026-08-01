import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

type DashboardEmptyStateProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
};

export default function DashboardEmptyState({
  title,
  description,
  icon: Icon = Inbox,
}: DashboardEmptyStateProps) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-8 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-sm">
        <Icon className="size-5" aria-hidden="true" />
      </div>

      <h3 className="mt-4 text-base font-bold text-slate-950">
        {title}
      </h3>

      <p className="mt-1 max-w-xs text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}

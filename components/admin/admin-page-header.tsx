import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type AdminBreadcrumb = { label: string; href?: string };

export type AdminPageHeaderProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  breadcrumbs?: AdminBreadcrumb[];
  actions?: ReactNode;
  className?: string;
};

export default function AdminPageHeader({
  title,
  description,
  icon: Icon,
  breadcrumbs = [],
  actions,
  className,
}: AdminPageHeaderProps) {
  return (
    <section className={cn("border-b border-slate-200 bg-white px-4 py-6 sm:px-6 xl:px-8", className)}>
      {breadcrumbs.length > 0 ? (
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5">
          {breadcrumbs.map((breadcrumb, index) => (
            <div key={`${breadcrumb.label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 ? <ChevronRight aria-hidden="true" className="size-3 text-slate-300" /> : null}
              {breadcrumb.href ? (
                <Link href={breadcrumb.href} className="text-[10px] font-semibold text-slate-500 transition hover:text-violet-700">{breadcrumb.label}</Link>
              ) : (
                <span className="text-[10px] font-semibold text-slate-400">{breadcrumb.label}</span>
              )}
            </div>
          ))}
        </nav>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {Icon ? <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700"><Icon aria-hidden="true" className="size-5" /></span> : null}
          <div className="min-w-0">
            <h1 className="text-2xl font-black tracking-[-0.035em] text-slate-950 sm:text-3xl">{title}</h1>
            {description ? <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{description}</p> : null}
          </div>
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </section>
  );
}

"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export type AdminNavigationItemProps = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number | string | null;
  exact?: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
  className?: string;
};

function isRouteActive(pathname: string, href: string, exact: boolean): boolean {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminNavigationItem({
  label,
  href,
  icon: Icon,
  badge = null,
  exact = false,
  collapsed = false,
  onNavigate,
  className,
}: AdminNavigationItemProps) {
  const pathname = usePathname();
  const active = isRouteActive(pathname, href, exact);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        "group relative flex min-h-11 items-center rounded-xl border px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950",
        collapsed ? "justify-center" : "gap-3",
        active
          ? "border-violet-400/25 bg-gradient-to-r from-violet-500/20 via-indigo-500/15 to-blue-500/10 text-white shadow-[0_8px_22px_rgba(79,70,229,0.14)]"
          : "border-transparent text-slate-400 hover:border-white/5 hover:bg-white/[0.05] hover:text-white",
        className,
      )}
    >
      <span aria-hidden="true" className={cn("absolute inset-y-2 left-0 w-0.5 rounded-r-full", active ? "bg-violet-400" : "bg-transparent")} />
      <Icon aria-hidden="true" className={cn("size-[18px] shrink-0", active ? "text-violet-300" : "text-slate-500 group-hover:text-slate-200")} />
      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {badge !== null && badge !== undefined ? (
            <span className={cn("inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold", active ? "bg-violet-400/20 text-violet-100" : "bg-slate-800 text-slate-300")}>{badge}</span>
          ) : null}
        </>
      ) : null}
    </Link>
  );
}

"use client";

import { AlertTriangle, Bell, CheckCheck, FileSearch, ShieldAlert, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export type AdminNotification = {
  id: string;
  title: string;
  description: string;
  href?: string;
  createdAtLabel: string;
  unread?: boolean;
  type?: "KYC" | "SECURITY" | "SYSTEM";
};

export type AdminNotificationsMenuProps = { notifications?: AdminNotification[]; className?: string };

const DEFAULT_NOTIFICATIONS: AdminNotification[] = [
  { id: "kyc-review", title: "New KYC verification", description: "A customer verification is ready for compliance review.", href: "/admin/kyc", createdAtLabel: "Just now", unread: true, type: "KYC" },
  { id: "security-alert", title: "Security review required", description: "A sign-in attempt was flagged for manual review.", href: "/admin/fraud", createdAtLabel: "12 min ago", unread: true, type: "SECURITY" },
];

function NotificationIcon({ type }: { type: AdminNotification["type"] }) {
  if (type === "KYC") return <FileSearch aria-hidden="true" className="size-4" />;
  if (type === "SECURITY") return <ShieldAlert aria-hidden="true" className="size-4" />;
  return <AlertTriangle aria-hidden="true" className="size-4" />;
}

export default function AdminNotificationsMenu({ notifications = DEFAULT_NOTIFICATIONS, className }: AdminNotificationsMenuProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(notifications);
  const ref = useRef<HTMLDivElement | null>(null);
  const unreadCount = items.filter((item) => item.unread).length;

  useEffect(() => {
    function outside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-label="Open admin notifications" aria-haspopup="menu" aria-expanded={open} className="relative inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700">
        <Bell aria-hidden="true" className="size-[18px]" />
        {unreadCount > 0 ? <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-extrabold text-white ring-2 ring-white">{unreadCount > 9 ? "9+" : unreadCount}</span> : null}
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 z-50 mt-3 w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.18)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <div><p className="text-sm font-extrabold text-slate-950">Notifications</p><p className="mt-0.5 text-[11px] text-slate-500">{unreadCount} unread alert{unreadCount === 1 ? "" : "s"}</p></div>
            <div className="flex gap-1">
              <button type="button" onClick={() => setItems((current) => current.map((item) => ({ ...item, unread: false })))} disabled={unreadCount === 0} className="inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"><CheckCheck aria-hidden="true" className="size-4" /></button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close notifications" className="inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"><X aria-hidden="true" className="size-4" /></button>
            </div>
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            {items.map((item) => {
              const content = <div className={cn("flex gap-3 border-b border-slate-100 px-4 py-4 transition hover:bg-slate-50", item.unread && "bg-violet-50/45")}>
                <span className={cn("mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl", item.type === "SECURITY" ? "bg-red-50 text-red-700" : item.type === "KYC" ? "bg-violet-50 text-violet-700" : "bg-amber-50 text-amber-700")}><NotificationIcon type={item.type} /></span>
                <div className="min-w-0 flex-1"><div className="flex items-start gap-2"><p className="min-w-0 flex-1 text-xs font-extrabold text-slate-900">{item.title}</p>{item.unread ? <span className="mt-1 size-2 shrink-0 rounded-full bg-violet-600" /> : null}</div><p className="mt-1 text-[11px] leading-4 text-slate-500">{item.description}</p><p className="mt-2 text-[10px] font-semibold text-slate-400">{item.createdAtLabel}</p></div>
              </div>;
              return item.href ? <Link key={item.id} href={item.href} role="menuitem" onClick={() => setOpen(false)} className="block">{content}</Link> : <div key={item.id}>{content}</div>;
            })}
          </div>
          <div className="border-t border-slate-100 p-3"><Link href="/admin/notifications" onClick={() => setOpen(false)} className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-slate-950 px-4 text-xs font-bold text-white">View all notifications</Link></div>
        </div>
      ) : null}
    </div>
  );
}

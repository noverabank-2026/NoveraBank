"use client";

import {
  Activity, Bell, BookOpenCheck, Building2, CircleDollarSign, CreditCard,
  FileSearch, Gauge, HandCoins, Headphones, Landmark, LayoutDashboard, Logs,
  Settings, ShieldAlert, ShieldCheck, SlidersHorizontal, Users, WalletCards, X,
} from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";

import AdminNavigationItem from "@/components/admin/admin-navigation-item";
import { cn } from "@/lib/utils";

export type AdminMobileSidebarProps = { open: boolean; onClose: () => void };

const ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Live Operations", href: "/admin/operations", icon: Activity },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Accounts", href: "/admin/accounts", icon: Landmark },
  { label: "Transactions", href: "/admin/transactions", icon: CircleDollarSign },
  { label: "Transfers", href: "/admin/transfers", icon: WalletCards },
  { label: "Cards", href: "/admin/cards", icon: CreditCard },
  { label: "Loans", href: "/admin/loans", icon: HandCoins },
  { label: "KYC Verification", href: "/admin/kyc", icon: FileSearch, badge: 3 },
  { label: "Compliance Cases", href: "/admin/compliance", icon: BookOpenCheck },
  { label: "Fraud & Risk", href: "/admin/fraud", icon: ShieldAlert, badge: 2 },
  { label: "Security Center", href: "/admin/security", icon: ShieldCheck },
  { label: "Support", href: "/admin/support", icon: Headphones },
  { label: "Notifications", href: "/admin/notifications", icon: Bell },
  { label: "Reports", href: "/admin/reports", icon: Gauge },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: Logs },
  { label: "Administrators", href: "/admin/administrators", icon: Building2 },
  { label: "System Controls", href: "/admin/system-controls", icon: SlidersHorizontal },
  { label: "Settings", href: "/admin/settings", icon: Settings },
] as const;

export default function AdminMobileSidebar({ open, onClose }: AdminMobileSidebarProps) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function escape(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    document.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", escape);
    };
  }, [onClose, open]);

  return (
    <div className={cn("fixed inset-0 z-[80] lg:hidden", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
      <button type="button" aria-label="Close admin navigation" onClick={onClose} className={cn("absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity", open ? "opacity-100" : "opacity-0")} />
      <aside className={cn("absolute inset-y-0 left-0 flex w-[min(88vw,320px)] flex-col border-r border-white/[0.06] bg-slate-950 text-white shadow-2xl transition-transform duration-300", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-20 items-center justify-between border-b border-white/[0.06] px-5">
          <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-white/10"><Image src="/logo.png" alt="Novera" width={34} height={34} className="size-8 object-contain" /></span><div><p className="text-sm font-black tracking-[0.08em]">NOVERA</p><p className="text-[10px] font-semibold text-slate-500">Admin Control Center</p></div></div>
          <button type="button" onClick={onClose} aria-label="Close sidebar" className="inline-flex size-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.06] hover:text-white"><X aria-hidden="true" className="size-5" /></button>
        </div>
        <nav aria-label="Mobile admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {ITEMS.map((item) => <AdminNavigationItem key={item.href} {...item} onNavigate={onClose} />)}
        </nav>
      </aside>
    </div>
  );
}

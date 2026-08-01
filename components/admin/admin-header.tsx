"use client";

import { Menu, Search, ShieldAlert } from "lucide-react";
import { usePathname } from "next/navigation";

import AdminNotificationsMenu from "@/components/admin/admin-notifications-menu";
import AdminProfileMenu, { type AdminProfile } from "@/components/admin/admin-profile-menu";

export type AdminHeaderProps = {
  admin: AdminProfile;
  onOpenMobileSidebar: () => void;
};

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/customers": "Customers",
  "/admin/accounts": "Accounts",
  "/admin/transactions": "Transactions",
  "/admin/transfers": "Transfers",
  "/admin/cards": "Cards",
  "/admin/loans": "Loans",
  "/admin/kyc": "KYC Verification",
  "/admin/compliance": "Compliance Cases",
  "/admin/fraud": "Fraud & Risk",
  "/admin/security": "Security Center",
  "/admin/support": "Support",
  "/admin/notifications": "Notifications",
  "/admin/reports": "Reports",
  "/admin/audit-logs": "Audit Logs",
  "/admin/administrators": "Administrators",
  "/admin/system-controls": "System Controls",
  "/admin/settings": "Settings",
};

function resolveTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  const match = Object.entries(PAGE_TITLES)
    .filter(([route]) => route !== "/admin" && pathname.startsWith(`${route}/`))
    .sort(([left], [right]) => right.length - left.length)[0];
  return match?.[1] ?? "Admin Control Center";
}

export default function AdminHeader({ admin, onOpenMobileSidebar }: AdminHeaderProps) {
  const pathname = usePathname();
  const title = resolveTitle(pathname);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="flex min-h-18 items-center gap-3 px-4 sm:px-6 xl:px-8">
        <button type="button" onClick={onOpenMobileSidebar} aria-label="Open admin navigation" className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 lg:hidden"><Menu aria-hidden="true" className="size-5" /></button>
        <div className="min-w-0"><p className="truncate text-base font-extrabold tracking-[-0.02em] text-slate-950">{title}</p><p className="hidden text-[10px] font-semibold text-slate-400 sm:block">Novera Bank administrative workspace</p></div>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <label className="hidden min-h-10 w-[min(32vw,340px)] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-violet-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100 xl:flex"><Search aria-hidden="true" className="size-4 shrink-0 text-slate-400" /><input type="search" placeholder="Search customers, transactions, cases…" aria-label="Search admin workspace" className="min-w-0 flex-1 bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400" /></label>
          <button type="button" aria-label="Open security alerts" className="hidden size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 sm:inline-flex"><ShieldAlert aria-hidden="true" className="size-[18px]" /></button>
          <AdminNotificationsMenu />
          <AdminProfileMenu admin={admin} />
        </div>
      </div>
    </header>
  );
}

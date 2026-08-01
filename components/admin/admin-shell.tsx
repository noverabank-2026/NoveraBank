"use client";

import { useState, type ReactNode } from "react";

import AdminHeader from "@/components/admin/admin-header";
import AdminMobileSidebar from "@/components/admin/admin-mobile-sidebar";
import AdminSidebar from "@/components/admin/admin-sidebar";
import type { AdminProfile } from "@/components/admin/admin-profile-menu";

export type AdminShellProps = {
  admin: AdminProfile;
  children: ReactNode;
};

export default function AdminShell({ admin, children }: AdminShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950">
      <div className="flex min-h-dvh">
        <AdminSidebar />
        <AdminMobileSidebar open={mobileSidebarOpen} onClose={() => setMobileSidebarOpen(false)} />
        <div className="min-w-0 flex-1">
          <AdminHeader admin={admin} onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />
          <main id="admin-main-content" className="min-h-[calc(100dvh-72px)] min-w-0 overflow-x-hidden">{children}</main>
        </div>
      </div>
    </div>
  );
}

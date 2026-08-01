"use client";

import { ChevronDown, LogOut, Settings, ShieldCheck, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export type AdminProfile = {
  firstName: string;
  lastName: string;
  email: string;
  roleLabel: string;
  avatarUrl?: string | null;
};

export type AdminProfileMenuProps = {
  admin: AdminProfile;
  className?: string;
  compact?: boolean;
};

function getInitials(admin: AdminProfile): string {
  return `${admin.firstName.charAt(0)}${admin.lastName.charAt(0)}`.toUpperCase();
}

export default function AdminProfileMenu({ admin, className, compact = false }: AdminProfileMenuProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    function closeOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    }
    function closeEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("mousedown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      const data = (await response.json().catch(() => null)) as { redirectTo?: string } | null;
      router.replace(data?.redirectTo ?? "/admin/login");
      router.refresh();
    } catch {
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn("flex min-h-11 items-center rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-violet-200 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40", compact ? "p-1.5" : "gap-3 px-2 py-1.5 sm:pr-3")}
      >
        {admin.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={admin.avatarUrl} alt="" className="size-8 rounded-lg object-cover" />
        ) : (
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 text-[11px] font-extrabold text-white">{getInitials(admin)}</span>
        )}
        {!compact ? (
          <>
            <span className="hidden min-w-0 text-left lg:block">
              <span className="block max-w-36 truncate text-xs font-extrabold text-slate-900">{admin.firstName} {admin.lastName}</span>
              <span className="block max-w-36 truncate text-[10px] text-slate-500">{admin.roleLabel}</span>
            </span>
            <ChevronDown aria-hidden="true" className={cn("hidden size-4 text-slate-400 transition lg:block", open && "rotate-180")} />
          </>
        ) : null}
      </button>

      {open ? (
        <div role="menu" className="absolute right-0 z-50 mt-3 w-[min(90vw,290px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.18)]">
          <div className="border-b border-slate-100 px-4 py-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-extrabold text-white">{getInitials(admin)}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-slate-950">{admin.firstName} {admin.lastName}</p>
                <p className="mt-0.5 truncate text-[10px] text-slate-500">{admin.email}</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-1 text-[9px] font-bold text-violet-700"><ShieldCheck aria-hidden="true" className="size-3" />{admin.roleLabel}</span>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close profile menu" className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X aria-hidden="true" className="size-4" /></button>
            </div>
          </div>
          <div className="p-2">
            <Link href="/admin/profile" role="menuitem" onClick={() => setOpen(false)} className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"><UserRound aria-hidden="true" className="size-4 text-slate-400" />Admin profile</Link>
            <Link href="/admin/settings" role="menuitem" onClick={() => setOpen(false)} className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"><Settings aria-hidden="true" className="size-4 text-slate-400" />Settings</Link>
          </div>
          <div className="border-t border-slate-100 p-2">
            <button type="button" role="menuitem" disabled={loggingOut} onClick={() => void handleLogout()} className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-60"><LogOut aria-hidden="true" className="size-4" />{loggingOut ? "Signing out…" : "Sign out"}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

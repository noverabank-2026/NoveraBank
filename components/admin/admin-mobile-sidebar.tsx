"use client";

import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  BookOpenCheck,
  Building2,
  CircleDollarSign,
  CreditCard,
  FileSearch,
  Gauge,
  HandCoins,
  Headphones,
  Landmark,
  LayoutDashboard,
  Logs,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import Image from "next/image";
import {
  useEffect,
} from "react";

import AdminNavigationItem from "@/components/admin/admin-navigation-item";
import { cn } from "@/lib/utils";

export type AdminMobileSidebarProps =
  Readonly<{
    open: boolean;
    onClose: () => void;
  }>;

const ADMIN_MOBILE_ITEMS = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Live Operations",
    href: "/admin/operations",
    icon: Activity,
  },

  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
  },
  {
    label: "Accounts",
    href: "/admin/accounts",
    icon: Landmark,
  },
  {
    label: "Transactions",
    href: "/admin/transactions",
    icon: CircleDollarSign,
  },
  {
    label: "Transfers",
    href: "/admin/transfers",
    icon: WalletCards,
  },
  {
    label: "Deposits",
    href: "/admin/deposits",
    icon: ArrowDownToLine,
  },
  {
    label: "Withdrawals",
    href: "/admin/withdrawals",
    icon: ArrowUpFromLine,
  },
  {
    label: "Cards",
    href: "/admin/cards",
    icon: CreditCard,
  },
  {
    label: "Loans",
    href: "/admin/loans",
    icon: HandCoins,
  },

  {
    label: "KYC Verification",
    href: "/admin/kyc",
    icon: FileSearch,
    badge: 3,
  },
  {
    label: "Compliance Cases",
    href: "/admin/compliance",
    icon: BookOpenCheck,
  },
  {
    label: "Fraud & Risk",
    href: "/admin/fraud",
    icon: ShieldAlert,
    badge: 2,
  },
  {
    label: "Security Center",
    href: "/admin/security",
    icon: ShieldCheck,
  },

  {
    label: "Support",
    href: "/admin/support",
    icon: Headphones,
  },
  {
    label: "Notifications",
    href: "/admin/notifications",
    icon: Bell,
  },
  {
    label: "Reports",
    href: "/admin/reports",
    icon: Gauge,
  },
  {
    label: "Audit Logs",
    href: "/admin/audit-logs",
    icon: Logs,
  },

  {
    label: "Administrators",
    href: "/admin/administrators",
    icon: Building2,
  },
  {
    label: "Payment Settings",
    href: "/admin/payment-settings",
    icon: CircleDollarSign,
  },
  {
    label: "System Controls",
    href: "/admin/system-controls",
    icon: SlidersHorizontal,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
] as const;

export default function AdminMobileSidebar({
  open,
  onClose,
}: AdminMobileSidebarProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    function handleEscape(
      event: KeyboardEvent,
    ): void {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [
    onClose,
    open,
  ]);

  return (
    <div
      aria-hidden={!open}
      className={cn(
        "fixed inset-0 z-[80] lg:hidden",
        open
          ? "pointer-events-auto"
          : "pointer-events-none",
      )}
    >
      <button
        type="button"
        aria-label="Close admin navigation"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={cn(
          [
            "absolute inset-0",
            "bg-slate-950/70 backdrop-blur-sm",
            "transition-opacity duration-300",
          ],
          open
            ? "opacity-100"
            : "opacity-0",
        )}
      />

      <aside
        aria-label="Mobile admin sidebar"
        className={cn(
          [
            "absolute inset-y-0 left-0",
            "flex w-[min(88vw,320px)] flex-col",
            "border-r border-white/[0.06]",
            "bg-slate-950 text-white shadow-2xl",
            "transition-transform duration-300 ease-out",
          ],
          open
            ? "translate-x-0"
            : "-translate-x-full",
        )}
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/[0.06] px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/10">
              <Image
                src="/logo.png"
                alt="Novera"
                width={34}
                height={34}
                className="size-8 object-contain"
                priority
              />
            </span>

            <div className="min-w-0">
              <p className="truncate text-sm font-black tracking-[0.08em]">
                NOVERA
              </p>

              <p className="truncate text-[10px] font-semibold text-slate-500">
                Admin Control Center
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            tabIndex={open ? 0 : -1}
            className={[
              "inline-flex size-10 shrink-0 items-center justify-center",
              "rounded-xl text-slate-400 transition",
              "hover:bg-white/[0.06] hover:text-white",
              "focus-visible:outline-none",
              "focus-visible:ring-2 focus-visible:ring-violet-500",
            ].join(" ")}
          >
            <X
              aria-hidden="true"
              className="size-5"
            />
          </button>
        </div>

        <nav
          aria-label="Mobile admin navigation"
          className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-5"
        >
          {ADMIN_MOBILE_ITEMS.map(
            (item) => (
              <AdminNavigationItem
                key={item.href}
                {...item}
                onNavigate={onClose}
              />
            ),
          )}
        </nav>

        <div className="shrink-0 border-t border-white/[0.06] p-3">
          <div className="rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.06] p-3">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={[
                  "size-2 shrink-0 rounded-full bg-emerald-400",
                  "shadow-[0_0_12px_rgba(52,211,153,0.75)]",
                ].join(" ")}
              />

              <p className="text-[10px] font-extrabold text-emerald-300">
                Production systems operational
              </p>
            </div>

            <p className="mt-1.5 text-[9px] leading-4 text-slate-500">
              Secure administrative access is active.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
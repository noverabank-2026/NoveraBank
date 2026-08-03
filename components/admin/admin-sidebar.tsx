"use client";

import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  BookOpenCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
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
} from "lucide-react";
import Image from "next/image";
import {
  useState,
} from "react";

import AdminNavigationItem from "@/components/admin/admin-navigation-item";
import { cn } from "@/lib/utils";

export type AdminSidebarProps = Readonly<{
  className?: string;
  defaultCollapsed?: boolean;
}>;

const ADMIN_NAVIGATION_SECTIONS = [
  {
    title: "Overview",

    items: [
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
    ],
  },

  {
    title: "Customers & Banking",

    items: [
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
    ],
  },

  {
    title: "Compliance & Security",

    items: [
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
    ],
  },

  {
    title: "Operations",

    items: [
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
    ],
  },

  {
    title: "Administration",

    items: [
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
    ],
  },
] as const;

export default function AdminSidebar({
  className,
  defaultCollapsed = false,
}: AdminSidebarProps) {
  const [
    collapsed,
    setCollapsed,
  ] = useState(
    defaultCollapsed,
  );

  return (
    <aside
      className={cn(
        [
          "hidden h-dvh shrink-0 flex-col",
          "border-r border-white/[0.06]",
          "bg-slate-950 text-white",
          "transition-[width] duration-300",
          "lg:sticky lg:top-0 lg:flex",
        ],
        collapsed
          ? "w-[84px]"
          : "w-[280px]",
        className,
      )}
    >
      <div
        className={cn(
          [
            "flex h-20 shrink-0 items-center",
            "border-b border-white/[0.06]",
          ],
          collapsed
            ? "justify-center px-3"
            : "justify-between px-5",
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/10">
            <Image
              src="/logo.png"
              alt="Novera"
              width={34}
              height={34}
              className="size-8 object-contain"
              priority
            />
          </span>

          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-black tracking-[0.08em]">
                NOVERA
              </p>

              <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-500">
                Admin Control Center
              </p>
            </div>
          ) : null}
        </div>

        {!collapsed ? (
          <button
            type="button"
            aria-label="Collapse admin sidebar"
            onClick={() => {
              setCollapsed(true);
            }}
            className={[
              "inline-flex size-9 shrink-0 items-center justify-center",
              "rounded-xl text-slate-500 transition",
              "hover:bg-white/[0.06] hover:text-white",
              "focus-visible:outline-none",
              "focus-visible:ring-2 focus-visible:ring-violet-500",
            ].join(" ")}
          >
            <ChevronLeft
              aria-hidden="true"
              className="size-4"
            />
          </button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        <nav
          aria-label="Admin navigation"
          className="space-y-6"
        >
          {ADMIN_NAVIGATION_SECTIONS.map(
            (section) => (
              <section
                key={section.title}
                aria-label={
                  section.title
                }
              >
                {!collapsed ? (
                  <p className="mb-2 px-3 text-[9px] font-extrabold uppercase tracking-[0.14em] text-slate-600">
                    {
                      section.title
                    }
                  </p>
                ) : null}

                <div className="space-y-1">
                  {section.items.map(
                    (item) => (
                      <AdminNavigationItem
                        key={
                          item.href
                        }
                        {...item}
                        collapsed={
                          collapsed
                        }
                      />
                    ),
                  )}
                </div>
              </section>
            ),
          )}
        </nav>
      </div>

      <div className="shrink-0 border-t border-white/[0.06] p-3">
        {collapsed ? (
          <button
            type="button"
            aria-label="Expand admin sidebar"
            onClick={() => {
              setCollapsed(false);
            }}
            className={[
              "inline-flex min-h-11 w-full items-center justify-center",
              "rounded-xl border border-white/[0.06]",
              "bg-white/[0.04] text-slate-400 transition",
              "hover:bg-white/[0.08] hover:text-white",
              "focus-visible:outline-none",
              "focus-visible:ring-2 focus-visible:ring-violet-500",
            ].join(" ")}
          >
            <ChevronRight
              aria-hidden="true"
              className="size-4"
            />
          </button>
        ) : (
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
        )}
      </div>
    </aside>
  );
}
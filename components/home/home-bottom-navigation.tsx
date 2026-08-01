"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  CreditCard,
  House,
  UserRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const navigationItems: NavigationItem[] = [
  {
    label: "Home",
    href: "/",
    icon: House,
  },
  {
    label: "Accounts",
    href: "/accounts",
    icon: WalletCards,
  },
  {
    label: "Transfer",
    href: "/transfers",
    icon: ArrowLeftRight,
  },
  {
    label: "Cards",
    href: "/cards",
    icon: CreditCard,
  },
  {
    label: "Profile",
    href: "/profile",
    icon: UserRound,
  },
];

function isNavigationItemActive(
  pathname: string,
  href: string,
): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function HomeBottomNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className={[
        "fixed inset-x-0 bottom-0 z-50",
        "w-full",
        "border-t border-slate-200/90",
        "bg-white/95",
        "shadow-[0_-8px_28px_rgba(15,23,42,0.10)]",
        "backdrop-blur-xl",
      ].join(" ")}
    >
      <div
        className={[
          "grid min-h-[68px] grid-cols-5 items-end",
          "px-1.5 pt-1",
          "pb-[max(8px,env(safe-area-inset-bottom))]",
          "min-[390px]:px-2",
        ].join(" ")}
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;

          const isActive = isNavigationItemActive(
            pathname,
            item.href,
          );

          const isTransfer = item.href === "/transfers";

          if (isTransfer) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className={[
                  "group relative flex min-w-0 flex-col",
                  "items-center justify-end",
                  "pb-0.5",
                  "focus-visible:outline-none",
                ].join(" ")}
              >
                <span
                  className={cn(
                    [
                      "absolute -top-[27px]",
                      "flex size-[56px] items-center justify-center",
                      "rounded-full",
                      "border-[4px] border-white",
                      "bg-gradient-to-br",
                      "from-[#168cff]",
                      "via-[#4f5fff]",
                      "to-[#b833e5]",
                      "text-white",
                      "shadow-[0_10px_24px_rgba(65,74,230,0.38)]",
                      "transition duration-200",
                      "group-hover:-translate-y-0.5",
                      "group-focus-visible:ring-2",
                      "group-focus-visible:ring-blue-500",
                      "group-focus-visible:ring-offset-2",
                    ],
                    isActive && "brightness-110",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className="size-6"
                    strokeWidth={2}
                  />
                </span>

                <span
                  className={cn(
                    [
                      "max-w-full truncate",
                      "text-[10px] font-medium leading-none",
                      "transition-colors",
                      "min-[390px]:text-[11px]",
                    ],
                    isActive
                      ? "text-blue-600"
                      : "text-slate-500 group-hover:text-slate-800",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className={[
                "group flex min-w-0 flex-col",
                "items-center justify-end gap-1",
                "pb-0.5",
                "focus-visible:outline-none",
              ].join(" ")}
            >
              <span
                className={[
                  "relative flex size-8 items-center justify-center",
                  "rounded-xl",
                  "transition duration-200",
                  "group-hover:bg-slate-100",
                  "group-focus-visible:ring-2",
                  "group-focus-visible:ring-blue-500",
                  "group-focus-visible:ring-offset-2",
                ].join(" ")}
              >
                <Icon
                  aria-hidden="true"
                  className={cn(
                    [
                      "size-5 transition-colors",
                      "min-[390px]:size-[21px]",
                    ],
                    isActive
                      ? "text-blue-600"
                      : "text-slate-500 group-hover:text-slate-800",
                  )}
                  strokeWidth={isActive ? 2.25 : 1.8}
                />

                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 size-1 rounded-full bg-blue-600"
                  />
                ) : null}
              </span>

              <span
                className={cn(
                  [
                    "max-w-full truncate",
                    "text-[10px] font-medium leading-none",
                    "transition-colors",
                    "min-[390px]:text-[11px]",
                  ],
                  isActive
                    ? "text-blue-600"
                    : "text-slate-500 group-hover:text-slate-800",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
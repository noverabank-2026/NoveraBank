"use client";

import {
  ArrowLeftRight,
  CreditCard,
  Home,
  Landmark,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import {
  usePathname,
} from "next/navigation";

type NavigationItem = {
  label: string;
  href: string;
  icon:
    | typeof Home
    | typeof Landmark
    | typeof ArrowLeftRight
    | typeof CreditCard
    | typeof UserRound;
  center?: boolean;
};

const NAVIGATION_ITEMS: readonly NavigationItem[] =
  [
    {
      label: "Home",
      href: "/home",
      icon: Home,
    },
    {
      label: "Accounts",
      href: "/accounts",
      icon: Landmark,
    },
    {
      label: "Transfer",
      href: "/transfers",
      icon: ArrowLeftRight,
      center: true,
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

function isRouteActive({
  pathname,
  href,
}: {
  pathname: string;
  href: string;
}): boolean {
  if (href === "/home") {
    return (
      pathname === "/home" ||
      pathname === "/"
    );
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

export default function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary banking navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-10px_30px_rgba(15,23,42,0.08)] backdrop-blur"
    >
      <div className="mx-auto grid w-full max-w-md grid-cols-5 items-end px-2">
        {NAVIGATION_ITEMS.map(
          (item) => {
            const active =
              isRouteActive({
                pathname,
                href: item.href,
              });

            const Icon = item.icon;

            if (item.center) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={
                    active
                      ? "page"
                      : undefined
                  }
                  className="group -mt-7 flex min-h-16 flex-col items-center justify-end gap-1 focus-visible:outline-none"
                >
                  <span
                    className={[
                      "inline-flex size-14 items-center justify-center rounded-full border-4 border-white shadow-lg transition",
                      active
                        ? "bg-violet-700 text-white"
                        : "bg-violet-600 text-white group-hover:bg-violet-700",
                    ].join(" ")}
                  >
                    <Icon
                      className="size-6"
                      aria-hidden="true"
                    />
                  </span>

                  <span
                    className={[
                      "text-[10px] font-black",
                      active
                        ? "text-violet-700"
                        : "text-slate-500",
                    ].join(" ")}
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
                aria-current={
                  active
                    ? "page"
                    : undefined
                }
                className={[
                  "flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
                  active
                    ? "text-violet-700"
                    : "text-slate-400 hover:text-slate-700",
                ].join(" ")}
              >
                <Icon
                  className="size-5"
                  aria-hidden="true"
                />

                <span className="text-[10px] font-black">
                  {item.label}
                </span>
              </Link>
            );
          },
        )}
      </div>
    </nav>
  );
}

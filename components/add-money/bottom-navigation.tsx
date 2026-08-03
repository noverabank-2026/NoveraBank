"use client";

import {
  CreditCard,
  Home,
  Landmark,
  UserRound,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  {
    label: "Home",
    href: "/dashboard",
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
    icon: WalletCards,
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
] as const;

export default function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur">
      <div className="mx-auto grid w-full max-w-md grid-cols-5 px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-bold",
                active
                  ? "text-violet-700"
                  : "text-slate-500",
              ].join(" ")}
            >
              <Icon
                className="size-5"
                aria-hidden="true"
              />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

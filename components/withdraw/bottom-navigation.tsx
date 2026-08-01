import Link from "next/link";
import {
  CreditCard,
  Home,
  Send,
  UserRound,
  WalletCards,
} from "lucide-react";

const items = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Accounts", href: "/accounts", icon: WalletCards },
  { label: "Transfer", href: "/transfers", icon: Send, primary: true },
  { label: "Cards", href: "/cards", icon: CreditCard },
  { label: "Profile", href: "/profile", icon: UserRound },
];

export default function BottomNavigation() {
  return (
    <nav
      aria-label="Banking navigation"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px] border-t border-slate-200 bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-2 backdrop-blur"
    >
      <div className="grid grid-cols-5 items-end">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-14 flex-col items-center justify-end gap-1 text-[11px] font-semibold text-slate-500"
            >
              <span
                className={[
                  "inline-flex items-center justify-center rounded-full",
                  item.primary
                    ? "-mt-6 size-14 bg-violet-600 text-white shadow-lg shadow-violet-300"
                    : "size-8",
                ].join(" ")}
              >
                <Icon
                  className={item.primary ? "size-6" : "size-5"}
                />
              </span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

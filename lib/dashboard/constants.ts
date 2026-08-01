import {
  BarChart3,
  CreditCard,
  Landmark,
  MoreHorizontal,
  Plus,
  Send,
  ShieldCheck,
  WalletCards,
  ArrowDownToLine,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const DASHBOARD_RECENT_TRANSACTION_LIMIT = 5;
export const DASHBOARD_ACCOUNT_LIMIT = 8;
export const DASHBOARD_CARD_LIMIT = 3;

export const DASHBOARD_DEFAULT_CURRENCY = "EUR";

export const DASHBOARD_ROUTES = {
  home: "/dashboard",
  accounts: "/accounts",
  transactions: "/transactions",
  addMoney: "/add-money",
  transfer: "/transfers",
  withdraw: "/withdraw",
  cards: "/cards",
  loans: "/loans",
  analytics: "/analytics",
  security: "/security",
  profile: "/profile",
  notifications: "/notifications",
  more: "/more",
} as const;

export type DashboardActionItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  iconClassName: string;
  backgroundClassName: string;
};

export const DASHBOARD_QUICK_ACTIONS: readonly DashboardActionItem[] = [
  {
    label: "Add Money",
    href: DASHBOARD_ROUTES.addMoney,
    icon: Plus,
    iconClassName: "text-white",
    backgroundClassName:
      "bg-gradient-to-br from-violet-500 to-indigo-600",
  },
  {
    label: "Transfer",
    href: DASHBOARD_ROUTES.transfer,
    icon: Send,
    iconClassName: "text-white",
    backgroundClassName:
      "bg-gradient-to-br from-blue-500 to-blue-700",
  },
  {
    label: "Withdraw",
    href: DASHBOARD_ROUTES.withdraw,
    icon: ArrowDownToLine,
    iconClassName: "text-white",
    backgroundClassName:
      "bg-gradient-to-br from-emerald-400 to-emerald-600",
  },
  {
    label: "Cards",
    href: DASHBOARD_ROUTES.cards,
    icon: CreditCard,
    iconClassName: "text-white",
    backgroundClassName:
      "bg-gradient-to-br from-fuchsia-500 to-violet-700",
  },
  {
    label: "More",
    href: DASHBOARD_ROUTES.more,
    icon: MoreHorizontal,
    iconClassName: "text-white",
    backgroundClassName:
      "bg-gradient-to-br from-slate-600 to-slate-800",
  },
] as const;

export const DASHBOARD_SERVICES: readonly DashboardActionItem[] = [
  {
    label: "Accounts",
    href: DASHBOARD_ROUTES.accounts,
    icon: Landmark,
    iconClassName: "text-emerald-600",
    backgroundClassName: "bg-emerald-50",
  },
  {
    label: "Loans",
    href: DASHBOARD_ROUTES.loans,
    icon: WalletCards,
    iconClassName: "text-violet-600",
    backgroundClassName: "bg-violet-50",
  },
  {
    label: "Analytics",
    href: DASHBOARD_ROUTES.analytics,
    icon: BarChart3,
    iconClassName: "text-blue-600",
    backgroundClassName: "bg-blue-50",
  },
  {
    label: "Security",
    href: DASHBOARD_ROUTES.security,
    icon: ShieldCheck,
    iconClassName: "text-orange-600",
    backgroundClassName: "bg-orange-50",
  },
] as const;

export const DASHBOARD_SUPPORTED_CURRENCIES = [
  "EUR",
  "USD",
  "GBP",
  "CHF",
] as const;

export type DashboardSupportedCurrency =
  (typeof DASHBOARD_SUPPORTED_CURRENCIES)[number];

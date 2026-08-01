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

export type DashboardIconName =
  | "plus"
  | "send"
  | "withdraw"
  | "credit-card"
  | "more"
  | "landmark"
  | "wallet-cards"
  | "analytics"
  | "security";

export type DashboardActionItem = {
  label: string;
  href: string;
  iconName: DashboardIconName;
  iconClassName: string;
  backgroundClassName: string;
};

export const DASHBOARD_QUICK_ACTIONS: readonly DashboardActionItem[] =
  [
    {
      label: "Add Money",
      href: DASHBOARD_ROUTES.addMoney,
      iconName: "plus",
      iconClassName: "text-white",
      backgroundClassName:
        "bg-gradient-to-br from-violet-500 to-indigo-600",
    },
    {
      label: "Transfer",
      href: DASHBOARD_ROUTES.transfer,
      iconName: "send",
      iconClassName: "text-white",
      backgroundClassName:
        "bg-gradient-to-br from-blue-500 to-blue-700",
    },
    {
      label: "Withdraw",
      href: DASHBOARD_ROUTES.withdraw,
      iconName: "withdraw",
      iconClassName: "text-white",
      backgroundClassName:
        "bg-gradient-to-br from-emerald-400 to-emerald-600",
    },
    {
      label: "Cards",
      href: DASHBOARD_ROUTES.cards,
      iconName: "credit-card",
      iconClassName: "text-white",
      backgroundClassName:
        "bg-gradient-to-br from-fuchsia-500 to-violet-700",
    },
    {
      label: "More",
      href: DASHBOARD_ROUTES.more,
      iconName: "more",
      iconClassName: "text-white",
      backgroundClassName:
        "bg-gradient-to-br from-slate-600 to-slate-800",
    },
  ] as const;

export const DASHBOARD_SERVICES: readonly DashboardActionItem[] =
  [
    {
      label: "Accounts",
      href: DASHBOARD_ROUTES.accounts,
      iconName: "landmark",
      iconClassName: "text-emerald-600",
      backgroundClassName: "bg-emerald-50",
    },
    {
      label: "Loans",
      href: DASHBOARD_ROUTES.loans,
      iconName: "wallet-cards",
      iconClassName: "text-violet-600",
      backgroundClassName: "bg-violet-50",
    },
    {
      label: "Analytics",
      href: DASHBOARD_ROUTES.analytics,
      iconName: "analytics",
      iconClassName: "text-blue-600",
      backgroundClassName: "bg-blue-50",
    },
    {
      label: "Security",
      href: DASHBOARD_ROUTES.security,
      iconName: "security",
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
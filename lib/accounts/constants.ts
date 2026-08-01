import type {
  AccountQuickAction,
  AccountShortcut,
  AccountsPeriod,
} from "@/lib/accounts/types";

export const ACCOUNTS_RECENT_TRANSACTION_LIMIT = 6;
export const ACCOUNTS_LIST_LIMIT = 50;
export const ACCOUNTS_DEFAULT_PERIOD: AccountsPeriod = "THIS_MONTH";
export const ACCOUNTS_DEFAULT_CURRENCY = "EUR";

export const ACCOUNTS_ROUTES = {
  accounts: "/accounts",
  openAccount: "/accounts/open",
  limits: "/accounts/limits",
  statements: "/accounts/statements",
  transactions: "/transactions",
  transfer: "/transfers",
  addMoney: "/add-money",
  internalTransfer: "/transfers/internal",
  cards: "/cards",
} as const;

export const ACCOUNT_SHORTCUTS: readonly AccountShortcut[] = [
  {
    title: "Add Account",
    description: "Open a new account",
    href: ACCOUNTS_ROUTES.openAccount,
    iconName: "add",
    iconBackgroundClassName:
      "bg-gradient-to-br from-violet-500 to-violet-700",
  },
  {
    title: "Account Limits",
    description: "View your limits",
    href: ACCOUNTS_ROUTES.limits,
    iconName: "limits",
    iconBackgroundClassName:
      "bg-gradient-to-br from-blue-500 to-blue-700",
  },
  {
    title: "Statements",
    description: "Download statements",
    href: ACCOUNTS_ROUTES.statements,
    iconName: "statements",
    iconBackgroundClassName:
      "bg-gradient-to-br from-emerald-500 to-emerald-700",
  },
] as const;

export const ACCOUNT_QUICK_ACTIONS: readonly AccountQuickAction[] = [
  {
    title: "Transfer Money",
    description: "Send instantly",
    href: ACCOUNTS_ROUTES.transfer,
    iconName: "transfer",
    iconBackgroundClassName:
      "bg-gradient-to-br from-violet-500 to-violet-700",
  },
  {
    title: "Add Money",
    description: "Top up account",
    href: ACCOUNTS_ROUTES.addMoney,
    iconName: "add",
    iconBackgroundClassName:
      "bg-gradient-to-br from-blue-500 to-blue-700",
  },
  {
    title: "Internal Transfer",
    description: "Between accounts",
    href: ACCOUNTS_ROUTES.internalTransfer,
    iconName: "internal",
    iconBackgroundClassName:
      "bg-gradient-to-br from-emerald-500 to-emerald-700",
  },
  {
    title: "Manage Cards",
    description: "View all cards",
    href: ACCOUNTS_ROUTES.cards,
    iconName: "cards",
    iconBackgroundClassName:
      "bg-gradient-to-br from-orange-400 to-orange-600",
  },
] as const;

export const ACCOUNTS_PERIODS: readonly {
  value: AccountsPeriod;
  label: string;
}[] = [
  { value: "THIS_MONTH", label: "This Month" },
  { value: "LAST_MONTH", label: "Last Month" },
  { value: "LAST_3_MONTHS", label: "Last 3 Months" },
  { value: "THIS_YEAR", label: "This Year" },
] as const;

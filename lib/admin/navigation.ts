import {
  Activity,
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
} from "lucide-react";

import type {
  AdminNavigationSection,
  AdminPermission,
} from "@/lib/admin/types";

export const ADMIN_NAVIGATION: readonly AdminNavigationSection[] = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        permission: "ADMIN_DASHBOARD_VIEW",
        exact: true,
      },
      {
        label: "Live Operations",
        href: "/admin/operations",
        icon: Activity,
        permission: "ADMIN_DASHBOARD_VIEW",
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
        permission: "CUSTOMERS_VIEW",
      },
      {
        label: "Accounts",
        href: "/admin/accounts",
        icon: Landmark,
        permission: "ACCOUNTS_VIEW",
      },
      {
        label: "Transactions",
        href: "/admin/transactions",
        icon: CircleDollarSign,
        permission: "TRANSACTIONS_VIEW",
      },
      {
        label: "Transfers",
        href: "/admin/transfers",
        icon: WalletCards,
        permission: "TRANSFERS_VIEW",
      },
      {
        label: "Cards",
        href: "/admin/cards",
        icon: CreditCard,
        permission: "CARDS_VIEW",
      },
      {
        label: "Loans",
        href: "/admin/loans",
        icon: HandCoins,
        permission: "LOANS_VIEW",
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
        permission: "KYC_VIEW",
      },
      {
        label: "Compliance Cases",
        href: "/admin/compliance",
        icon: BookOpenCheck,
        permission: "COMPLIANCE_VIEW",
      },
      {
        label: "Fraud & Risk",
        href: "/admin/fraud",
        icon: ShieldAlert,
        permission: "FRAUD_VIEW",
      },
      {
        label: "Security Center",
        href: "/admin/security",
        icon: ShieldCheck,
        permission: "AUDIT_LOGS_VIEW",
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
        permission: "SUPPORT_VIEW",
      },
      {
        label: "Notifications",
        href: "/admin/notifications",
        icon: Bell,
        permission: "NOTIFICATIONS_VIEW",
      },
      {
        label: "Reports",
        href: "/admin/reports",
        icon: Gauge,
        permission: "REPORTS_VIEW",
      },
      {
        label: "Audit Logs",
        href: "/admin/audit-logs",
        icon: Logs,
        permission: "AUDIT_LOGS_VIEW",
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
        permission: "ADMINISTRATORS_VIEW",
      },
      {
        label: "System Controls",
        href: "/admin/system-controls",
        icon: SlidersHorizontal,
        permission: "SYSTEM_SETTINGS_VIEW",
      },
      {
        label: "Settings",
        href: "/admin/settings",
        icon: Settings,
        permission: "SYSTEM_SETTINGS_VIEW",
      },
    ],
  },
];

export function getAdminNavigationForPermissions(
  permissions: readonly AdminPermission[],
): AdminNavigationSection[] {
  return ADMIN_NAVIGATION.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) =>
        !item.permission ||
        permissions.includes(item.permission),
    ),
  })).filter((section) => section.items.length > 0);
}

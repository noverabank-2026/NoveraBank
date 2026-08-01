import { UserRole } from "@prisma/client";

import type {
  AdminPermission,
} from "@/lib/admin/types";

const ALL_ADMIN_PERMISSIONS: readonly AdminPermission[] = [
  "ADMIN_DASHBOARD_VIEW",
  "CUSTOMERS_VIEW",
  "CUSTOMERS_MANAGE",
  "ACCOUNTS_VIEW",
  "ACCOUNTS_MANAGE",
  "TRANSACTIONS_VIEW",
  "TRANSACTIONS_MANAGE",
  "TRANSFERS_VIEW",
  "TRANSFERS_MANAGE",
  "CARDS_VIEW",
  "CARDS_MANAGE",
  "LOANS_VIEW",
  "LOANS_MANAGE",
  "KYC_VIEW",
  "KYC_REVIEW",
  "COMPLIANCE_VIEW",
  "COMPLIANCE_MANAGE",
  "FRAUD_VIEW",
  "FRAUD_MANAGE",
  "SUPPORT_VIEW",
  "SUPPORT_MANAGE",
  "NOTIFICATIONS_VIEW",
  "NOTIFICATIONS_MANAGE",
  "REPORTS_VIEW",
  "AUDIT_LOGS_VIEW",
  "ADMINISTRATORS_VIEW",
  "ADMINISTRATORS_MANAGE",
  "SYSTEM_SETTINGS_VIEW",
  "SYSTEM_SETTINGS_MANAGE",
];

const ROLE_PERMISSIONS: Record<UserRole, readonly AdminPermission[]> = {
  [UserRole.CUSTOMER]: [],

  [UserRole.SUPPORT]: [
    "ADMIN_DASHBOARD_VIEW",
    "CUSTOMERS_VIEW",
    "SUPPORT_VIEW",
    "SUPPORT_MANAGE",
    "NOTIFICATIONS_VIEW",
  ],

  [UserRole.COMPLIANCE]: [
    "ADMIN_DASHBOARD_VIEW",
    "CUSTOMERS_VIEW",
    "KYC_VIEW",
    "KYC_REVIEW",
    "COMPLIANCE_VIEW",
    "COMPLIANCE_MANAGE",
    "AUDIT_LOGS_VIEW",
  ],

  [UserRole.RISK]: [
    "ADMIN_DASHBOARD_VIEW",
    "CUSTOMERS_VIEW",
    "TRANSACTIONS_VIEW",
    "TRANSFERS_VIEW",
    "FRAUD_VIEW",
    "FRAUD_MANAGE",
    "COMPLIANCE_VIEW",
    "AUDIT_LOGS_VIEW",
  ],

  [UserRole.FINANCE]: [
    "ADMIN_DASHBOARD_VIEW",
    "CUSTOMERS_VIEW",
    "ACCOUNTS_VIEW",
    "TRANSACTIONS_VIEW",
    "TRANSACTIONS_MANAGE",
    "TRANSFERS_VIEW",
    "TRANSFERS_MANAGE",
    "REPORTS_VIEW",
    "AUDIT_LOGS_VIEW",
  ],

  [UserRole.OPERATIONS]: [
    "ADMIN_DASHBOARD_VIEW",
    "CUSTOMERS_VIEW",
    "CUSTOMERS_MANAGE",
    "ACCOUNTS_VIEW",
    "ACCOUNTS_MANAGE",
    "TRANSACTIONS_VIEW",
    "TRANSFERS_VIEW",
    "CARDS_VIEW",
    "CARDS_MANAGE",
    "LOANS_VIEW",
    "LOANS_MANAGE",
    "SUPPORT_VIEW",
    "NOTIFICATIONS_VIEW",
    "REPORTS_VIEW",
  ],

  [UserRole.AUDITOR]: [
    "ADMIN_DASHBOARD_VIEW",
    "CUSTOMERS_VIEW",
    "ACCOUNTS_VIEW",
    "TRANSACTIONS_VIEW",
    "TRANSFERS_VIEW",
    "CARDS_VIEW",
    "LOANS_VIEW",
    "KYC_VIEW",
    "COMPLIANCE_VIEW",
    "FRAUD_VIEW",
    "REPORTS_VIEW",
    "AUDIT_LOGS_VIEW",
  ],

  [UserRole.ADMIN]: [
    ...ALL_ADMIN_PERMISSIONS.filter(
      (permission) =>
        permission !== "ADMINISTRATORS_MANAGE" &&
        permission !== "SYSTEM_SETTINGS_MANAGE",
    ),
  ],

  [UserRole.SUPER_ADMIN]: ALL_ADMIN_PERMISSIONS,
};

export const ADMIN_ROLES: readonly UserRole[] = [
  UserRole.ADMIN,
  UserRole.SUPER_ADMIN,
  UserRole.SUPPORT,
  UserRole.COMPLIANCE,
  UserRole.RISK,
  UserRole.FINANCE,
  UserRole.OPERATIONS,
  UserRole.AUDITOR,
];

export function isAdminRole(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role);
}

export function getPermissionsForRole(
  role: UserRole,
): AdminPermission[] {
  return [...ROLE_PERMISSIONS[role]];
}

export function hasAdminPermission(
  permissions: readonly AdminPermission[],
  permission: AdminPermission,
): boolean {
  return permissions.includes(permission);
}

export function hasAnyAdminPermission(
  permissions: readonly AdminPermission[],
  requiredPermissions: readonly AdminPermission[],
): boolean {
  return requiredPermissions.some((permission) =>
    permissions.includes(permission),
  );
}

export function hasAllAdminPermissions(
  permissions: readonly AdminPermission[],
  requiredPermissions: readonly AdminPermission[],
): boolean {
  return requiredPermissions.every((permission) =>
    permissions.includes(permission),
  );
}

export function getAdminRoleLabel(role: UserRole): string {
  switch (role) {
    case UserRole.SUPER_ADMIN:
      return "Super Administrator";
    case UserRole.ADMIN:
      return "Administrator";
    case UserRole.SUPPORT:
      return "Support Agent";
    case UserRole.COMPLIANCE:
      return "Compliance Officer";
    case UserRole.RISK:
      return "Risk Officer";
    case UserRole.FINANCE:
      return "Finance Officer";
    case UserRole.OPERATIONS:
      return "Operations Officer";
    case UserRole.AUDITOR:
      return "Auditor";
    case UserRole.CUSTOMER:
    default:
      return "Customer";
  }
}

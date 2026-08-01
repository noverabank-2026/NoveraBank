import type {
  UserRole,
  UserStatus,
} from "@prisma/client";
import type { LucideIcon } from "lucide-react";

export type AdminPermission =
  | "ADMIN_DASHBOARD_VIEW"
  | "CUSTOMERS_VIEW"
  | "CUSTOMERS_MANAGE"
  | "ACCOUNTS_VIEW"
  | "ACCOUNTS_MANAGE"
  | "TRANSACTIONS_VIEW"
  | "TRANSACTIONS_MANAGE"
  | "TRANSFERS_VIEW"
  | "TRANSFERS_MANAGE"
  | "CARDS_VIEW"
  | "CARDS_MANAGE"
  | "LOANS_VIEW"
  | "LOANS_MANAGE"
  | "KYC_VIEW"
  | "KYC_REVIEW"
  | "COMPLIANCE_VIEW"
  | "COMPLIANCE_MANAGE"
  | "FRAUD_VIEW"
  | "FRAUD_MANAGE"
  | "SUPPORT_VIEW"
  | "SUPPORT_MANAGE"
  | "NOTIFICATIONS_VIEW"
  | "NOTIFICATIONS_MANAGE"
  | "REPORTS_VIEW"
  | "AUDIT_LOGS_VIEW"
  | "ADMINISTRATORS_VIEW"
  | "ADMINISTRATORS_MANAGE"
  | "SYSTEM_SETTINGS_VIEW"
  | "SYSTEM_SETTINGS_MANAGE";

export type AdminSessionUser = {
  id: string;
  publicId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  countryCode: string;
  avatarUrl: string | null;
};

export type AdminSession = {
  sessionId: string;
  user: AdminSessionUser;
  permissions: AdminPermission[];
  expiresAt: Date;
  lastSeenAt: Date;
};

export type AdminSessionFailureReason =
  | "MISSING_TOKEN"
  | "SESSION_NOT_FOUND"
  | "SESSION_REVOKED"
  | "SESSION_EXPIRED"
  | "USER_NOT_FOUND"
  | "USER_DELETED"
  | "INVALID_ROLE"
  | "ACCOUNT_RESTRICTED"
  | "DATABASE_ERROR";

export type AdminSessionResult =
  | {
      authenticated: true;
      session: AdminSession;
    }
  | {
      authenticated: false;
      reason: AdminSessionFailureReason;
    };

export type AdminNavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: AdminPermission;
  exact?: boolean;
  badge?: number | string;
};

export type AdminNavigationSection = {
  title: string;
  items: AdminNavigationItem[];
};

export type AdminProfileView = {
  firstName: string;
  lastName: string;
  email: string;
  roleLabel: string;
  avatarUrl?: string | null;
};

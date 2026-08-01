import { redirect } from "next/navigation";

import {
  hasAllAdminPermissions,
  hasAnyAdminPermission,
} from "@/lib/admin/permissions";
import { getAdminSession } from "@/lib/admin/get-admin-session";
import type {
  AdminPermission,
  AdminSession,
} from "@/lib/admin/types";

export type RequireAdminOptions = {
  permissions?: readonly AdminPermission[];
  requireAllPermissions?: boolean;
  loginRedirect?: string;
  forbiddenRedirect?: string;
};

export async function requireAdmin(
  options: RequireAdminOptions = {},
): Promise<AdminSession> {
  const {
    permissions = [],
    requireAllPermissions = true,
    loginRedirect = "/admin/login",
    forbiddenRedirect = "/admin?error=forbidden",
  } = options;

  const result = await getAdminSession();

  if (!result.authenticated) {
    switch (result.reason) {
      case "INVALID_ROLE":
      case "ACCOUNT_RESTRICTED":
        redirect(`${loginRedirect}?error=access-denied`);

      case "SESSION_EXPIRED":
        redirect(`${loginRedirect}?reason=session-expired`);

      case "SESSION_REVOKED":
        redirect(`${loginRedirect}?reason=session-revoked`);

      case "DATABASE_ERROR":
        redirect(`${loginRedirect}?error=service-unavailable`);

      case "MISSING_TOKEN":
      case "SESSION_NOT_FOUND":
      case "USER_NOT_FOUND":
      case "USER_DELETED":
      default:
        redirect(loginRedirect);
    }
  }

  if (permissions.length > 0) {
    const allowed = requireAllPermissions
      ? hasAllAdminPermissions(
          result.session.permissions,
          permissions,
        )
      : hasAnyAdminPermission(
          result.session.permissions,
          permissions,
        );

    if (!allowed) {
      redirect(forbiddenRedirect);
    }
  }

  return result.session;
}

import type { Metadata } from "next";
import type { ReactNode } from "react";

import AdminShell from "@/components/admin/admin-shell";
import { getAdminRoleLabel } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/admin/require-admin";

export const metadata: Metadata = {
  title: {
    default: "Admin Control Center",
    template: "%s | Novera Bank Admin",
  },
  description:
    "Secure administrative workspace for Novera Bank operations, compliance, customers and system controls.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

type ProtectedAdminLayoutProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Protected layout for the complete Novera Bank administration area.
 *
 * All pages placed inside:
 *
 * app/admin/(protected)/
 *
 * are automatically protected by the current admin session.
 *
 * The route group "(protected)" does not appear in the URL.
 *
 * Examples:
 * - app/admin/(protected)/page.tsx            => /admin
 * - app/admin/(protected)/customers/page.tsx  => /admin/customers
 * - app/admin/(protected)/kyc/page.tsx        => /admin/kyc
 * - app/admin/(protected)/settings/page.tsx   => /admin/settings
 */
export default async function ProtectedAdminLayout({
  children,
}: ProtectedAdminLayoutProps) {
  const adminSession = await requireAdmin({
    permissions: ["ADMIN_DASHBOARD_VIEW"],
    requireAllPermissions: true,
    loginRedirect: "/admin/login",
    forbiddenRedirect: "/admin/login?error=access-denied",
  });

  const adminProfile = {
    firstName: adminSession.user.firstName,
    lastName: adminSession.user.lastName,
    email: adminSession.user.email,
    roleLabel: getAdminRoleLabel(adminSession.user.role),
    avatarUrl: adminSession.user.avatarUrl,
  };

  return (
    <AdminShell admin={adminProfile}>
      {children}
    </AdminShell>
  );
}
import {
  UserRole,
  UserStatus,
} from "@prisma/client";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import BankingHeader from "@/components/banking/banking-header";
import MobileBottomNavigation from "@/components/banking/mobile-bottom-navigation";
import { getCurrentSession } from "@/lib/auth/session";

/* =========================================================
 * METADATA
 * ======================================================= */

export const metadata: Metadata = {
  title: {
    default: "Novera Bank",
    template: "%s | Novera Bank",
  },
  description:
    "Secure access to your Novera Bank accounts, transfers, cards and banking services.",
  applicationName: "Novera Bank",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

/**
 * Banking pages always depend on the current authenticated session.
 * They must never be statically generated or served from a stale cache.
 */
export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
 * TYPES
 * ======================================================= */

type BankingLayoutProps = Readonly<{
  children: ReactNode;
}>;

/* =========================================================
 * LAYOUT
 * ======================================================= */

/**
 * Shared authenticated layout for the Novera Bank customer area.
 *
 * Every page created inside `app/(banking)` automatically receives:
 *
 * - authenticated customer protection;
 * - verified-email protection;
 * - the shared banking header;
 * - the shared mobile bottom navigation;
 * - the common banking background and responsive structure.
 *
 * The `(banking)` route group is not included in public URLs.
 *
 * Examples:
 *
 * app/(banking)/dashboard/page.tsx → /dashboard
 * app/(banking)/accounts/page.tsx  → /accounts
 * app/(banking)/transfer/page.tsx  → /transfer
 * app/(banking)/cards/page.tsx     → /cards
 * app/(banking)/settings/page.tsx  → /settings
 * app/(banking)/kyc/page.tsx       → /kyc
 */
export default async function BankingLayout({
  children,
}: BankingLayoutProps) {
  const authentication = await getCurrentSession(
    undefined,
    {
      /**
       * Refreshes the session activity timestamp when supported
       * by the session helper.
       */
      touch: true,

      /**
       * Banking pages must only be accessible after email
       * verification.
       */
      requireVerifiedEmail: true,

      /**
       * Only customers may access the customer banking area.
       */
      allowedRoles: [UserRole.CUSTOMER],

      /**
       * Customers awaiting identity verification may still access:
       *
       * - the dashboard;
       * - account settings;
       * - their profile;
       * - the complete KYC flow.
       *
       * Sensitive operations must later require ACTIVE status
       * directly inside their API routes or server actions.
       */
      allowedStatuses: [
        UserStatus.PENDING_KYC,
        UserStatus.ACTIVE,
      ],
    },
  );

  /* =======================================================
   * AUTHENTICATION REDIRECTIONS
   * ===================================================== */

  if (!authentication.authenticated) {
    switch (authentication.reason) {
      case "EMAIL_NOT_VERIFIED":
        redirect("/verify-email");

      case "INVALID_ROLE":
        redirect("/login?error=unauthorized-role");

      case "ACCOUNT_RESTRICTED":
        redirect("/login?error=account-restricted");

      case "SESSION_EXPIRED":
        redirect("/login?reason=session-expired");

      case "SESSION_REVOKED":
        redirect("/login?reason=session-revoked");

      case "USER_DELETED":
        redirect("/login?error=account-unavailable");

      case "DATABASE_ERROR":
        redirect("/login?error=service-unavailable");

      case "MISSING_TOKEN":
      case "SESSION_NOT_FOUND":
      default:
        redirect("/login");
    }
  }

  /*
   * TypeScript now knows that authentication is successful.
   * The authenticated user can safely be passed to client UI
   * components without exposing sensitive session information.
   */
  const user = authentication.user;

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950 antialiased">
      {/* ===================================================
       * ACCESSIBILITY
       * ================================================= */}

      <a
        href="#banking-main-content"
        className={[
          "fixed left-4 top-4 z-[120]",
          "-translate-y-24",
          "rounded-lg bg-slate-950",
          "px-4 py-2.5",
          "text-sm font-semibold text-white",
          "shadow-xl",
          "transition-transform",
          "focus:translate-y-0",
          "focus:outline-none",
          "focus:ring-2",
          "focus:ring-violet-400",
          "focus:ring-offset-2",
        ].join(" ")}
      >
        Skip to main content
      </a>

      {/* ===================================================
       * BANKING APPLICATION SHELL
       * ================================================= */}

      <div className="relative flex min-h-dvh w-full flex-col">
        {/* =================================================
         * SHARED BANKING HEADER
         * =============================================== */}

        <BankingHeader
          user={{
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
          }}
          notifications={[]}
          unreadNotificationCount={0}
          notificationsHref="/notifications"
          profileHref="/settings/profile"
          settingsHref="/settings"
          kycHref="/kyc"
          supportHref="/settings/help"
          logoutEndpoint="/api/auth/logout"
          loginHref="/login"
        />

        {/* =================================================
         * PAGE STRUCTURE
         * =============================================== */}

        <div className="relative flex min-h-0 flex-1">
          {/*
           * The desktop banking sidebar will be inserted here
           * after `components/banking/banking-sidebar.tsx`
           * has been created.
           *
           * Planned structure:
           *
           * <BankingSidebar />
           *
           * <div className="min-w-0 flex-1">
           *   <main>{children}</main>
           * </div>
           */}

          <div className="relative flex min-w-0 flex-1 flex-col">
            <main
              id="banking-main-content"
              tabIndex={-1}
              className={[
                "relative min-h-0 flex-1",
                "w-full min-w-0",
                "overflow-x-hidden",
                "outline-none",
              ].join(" ")}
            >
              {children}
            </main>
          </div>
        </div>

        {/* =================================================
         * SHARED MOBILE BOTTOM NAVIGATION
         * =============================================== */}

        <MobileBottomNavigation />
      </div>
    </div>
  );
}
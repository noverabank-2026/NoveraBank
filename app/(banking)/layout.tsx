import { createHash } from "node:crypto";

import {
  SessionStatus,
  UserRole,
  UserStatus,
} from "@prisma/client";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import BankingHeader from "@/components/banking/banking-header";
import MobileBottomNavigation from "@/components/banking/mobile-bottom-navigation";
import { prisma } from "@/lib/prisma";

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
 * Banking pages depend on the authenticated customer session.
 * They must never be statically generated or served from cache.
 */
export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
 * CONSTANTS
 * ======================================================= */

const DEFAULT_SESSION_COOKIE_NAME =
  "novera_session";

const CUSTOMER_ALLOWED_STATUSES = [
  UserStatus.PENDING_KYC,
  UserStatus.ACTIVE,
] as const;

/* =========================================================
 * TYPES
 * ======================================================= */

type BankingLayoutProps = Readonly<{
  children: ReactNode;
}>;

type BankingCustomer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailVerifiedAt: Date | null;
};

/* =========================================================
 * SESSION HELPERS
 * ======================================================= */

function getSessionCookieName(): string {
  return (
    process.env.SESSION_COOKIE_NAME?.trim() ||
    DEFAULT_SESSION_COOKIE_NAME
  );
}

function normalizeSessionToken(
  value: string | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim();

  if (
    normalized.length < 20 ||
    normalized.length > 1_024
  ) {
    return null;
  }

  return normalized;
}

function hashSessionToken(
  rawToken: string,
): string {
  return createHash("sha256")
    .update(rawToken)
    .digest("hex");
}

function isAllowedCustomerStatus(
  status: UserStatus,
): boolean {
  return CUSTOMER_ALLOWED_STATUSES.some(
    (allowedStatus) =>
      allowedStatus === status,
  );
}

/* =========================================================
 * AUTHENTICATION
 * ======================================================= */

async function requireBankingCustomer(): Promise<BankingCustomer> {
  const cookieStore = await cookies();

  const rawToken =
    normalizeSessionToken(
      cookieStore.get(
        getSessionCookieName(),
      )?.value,
    );

  if (!rawToken) {
    redirect("/login");
  }

  const tokenHash =
    hashSessionToken(rawToken);

  let session:
    | {
        status: SessionStatus;
        expiresAt: Date;
        revokedAt: Date | null;
        user: BankingCustomer;
      }
    | null;

  try {
    session =
      await prisma.session.findUnique({
        where: {
          tokenHash,
        },

        select: {
          status: true,
          expiresAt: true,
          revokedAt: true,

          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
              status: true,
              emailVerifiedAt: true,
            },
          },
        },
      });
  } catch (error: unknown) {
    console.error(
      "[BANKING_LAYOUT_SESSION_DATABASE_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack:
              process.env.NODE_ENV ===
              "development"
                ? error.stack
                : undefined,
          }
        : error,
    );

    redirect(
      "/login?error=service-unavailable",
    );
  }

  if (!session) {
    redirect(
      "/login?reason=session-not-found",
    );
  }

  if (
    session.status ===
      SessionStatus.REVOKED ||
    session.revokedAt
  ) {
    redirect(
      "/login?reason=session-revoked",
    );
  }

  if (
    session.status !==
      SessionStatus.ACTIVE ||
    session.expiresAt.getTime() <=
      Date.now()
  ) {
    redirect(
      "/login?reason=session-expired",
    );
  }

  const user = session.user;

  if (
    user.role !== UserRole.CUSTOMER
  ) {
    redirect(
      "/login?error=unauthorized-role",
    );
  }

  if (!user.emailVerifiedAt) {
    redirect("/verify-email");
  }

  if (
    !isAllowedCustomerStatus(
      user.status,
    )
  ) {
    redirect(
      "/login?error=account-restricted",
    );
  }

  return user;
}

/* =========================================================
 * LAYOUT
 * ======================================================= */

/**
 * Shared protected layout for the Novera Bank customer area.
 *
 * Pages inside `app/(banking)` automatically receive:
 *
 * - authenticated customer protection;
 * - verified-email protection;
 * - ACTIVE and PENDING_KYC status support;
 * - the shared banking header;
 * - the mobile bottom navigation;
 * - the responsive banking shell.
 */
export default async function BankingLayout({
  children,
}: BankingLayoutProps) {
  const user =
    await requireBankingCustomer();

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
         * BANKING PAGE CONTENT
         * =============================================== */}

        <div className="relative flex min-h-0 flex-1">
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
         * MOBILE BOTTOM NAVIGATION
         * =============================================== */}

        <MobileBottomNavigation />
      </div>
    </div>
  );
}
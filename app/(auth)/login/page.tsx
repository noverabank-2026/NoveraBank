import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  CreditCard,
  Globe2,
  Landmark,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WalletCards,
} from "lucide-react";
import {
  UserRole,
  UserStatus,
} from "@prisma/client";

import AuthFooter from "@/components/auth/auth-footer";
import BenefitsSection from "@/components/auth/benefits-section";
import LoginForm from "@/components/auth/login-form";
import MobileLoginHeader from "@/components/auth/mobile-login-header";
import SecurityBanner from "@/components/auth/security-banner";
import SocialLoginButtons from "@/components/auth/social-login-buttons";
import { cn } from "@/lib/utils";
import { getCurrentSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Log In | Novera Bank",
  description:
    "Securely log in to your Novera Bank account and manage your money, cards, transfers and loans.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

const AUTH_FEATURES = [
  {
    id: "secure-access",
    title: "Secure banking access",
    description:
      "Advanced session protection and encrypted account access.",
    icon: ShieldCheck,
  },
  {
    id: "global-banking",
    title: "Global digital banking",
    description:
      "Manage your finances across supported countries and currencies.",
    icon: Globe2,
  },
  {
    id: "real-time-control",
    title: "Real-time account control",
    description:
      "Access balances, transfers, cards and financial activity instantly.",
    icon: Smartphone,
  },
] as const;

const TRUST_ITEMS = [
  "Bank-level encrypted access",
  "Secure session management",
  "Continuous fraud monitoring",
] as const;

function LoginFormFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[430px] w-full items-center justify-center"
    >
      <div className="flex flex-col items-center text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-violet-50 text-violet-700">
          <LoaderCircle
            aria-hidden="true"
            className="size-6 animate-spin"
            strokeWidth={2}
          />
        </span>

        <p className="mt-4 text-sm font-semibold text-slate-900">
          Loading secure login
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          Preparing your protected banking access…
        </p>
      </div>
    </div>
  );
}

function BrandLogo({
  className,
}: {
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Go to Novera Bank home page"
      className={cn(
        [
          "inline-flex items-center gap-3",
          "rounded-xl",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-white/50",
          "focus-visible:ring-offset-2",
          "focus-visible:ring-offset-slate-950",
        ],
        className,
      )}
    >
      <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-white/15 bg-white/10 shadow-[0_12px_30px_rgba(0,0,0,0.2)] backdrop-blur">
        <Landmark
          aria-hidden="true"
          className="size-6 text-white"
          strokeWidth={2}
        />
      </span>

      <span className="leading-none">
        <span className="block text-[21px] font-extrabold tracking-[-0.035em] text-white">
          NOVERA
        </span>

        <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.23em] text-white/60">
          Digital Bank
        </span>
      </span>
    </Link>
  );
}

function DesktopVisualPanel() {
  return (
    <aside className="relative hidden min-h-screen overflow-hidden bg-slate-950 lg:flex lg:flex-col">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(124,58,237,0.34),transparent_32%),radial-gradient(circle_at_85%_28%,rgba(37,99,235,0.26),transparent_34%),radial-gradient(circle_at_55%_90%,rgba(217,70,239,0.18),transparent_36%)]"
      />

      <div
        aria-hidden="true"
        className="absolute -left-32 top-24 size-[420px] rounded-full border border-white/10"
      />

      <div
        aria-hidden="true"
        className="absolute -left-16 top-40 size-[320px] rounded-full border border-white/[0.07]"
      />

      <div
        aria-hidden="true"
        className="absolute -right-32 bottom-[-100px] size-[480px] rounded-full bg-violet-600/10 blur-3xl"
      />

      <div className="relative z-10 flex min-h-screen flex-col px-10 py-9 xl:px-14 xl:py-11">
        <div className="flex items-center justify-between">
          <BrandLogo />

          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/10 px-3 py-2 text-[11px] font-semibold text-emerald-200 backdrop-blur">
            <LockKeyhole
              aria-hidden="true"
              className="size-3.5"
              strokeWidth={2}
            />
            Secure access
          </span>
        </div>

        <div className="my-auto max-w-[620px] py-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-100 backdrop-blur">
            <Sparkles
              aria-hidden="true"
              className="size-3.5"
              strokeWidth={2}
            />
            Banking without complexity
          </div>

          <h1 className="mt-7 max-w-[570px] text-[46px] font-extrabold leading-[1.05] tracking-[-0.045em] text-white xl:text-[58px]">
            Your money.
            <span className="block bg-gradient-to-r from-blue-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              Fully under control.
            </span>
          </h1>

          <p className="mt-6 max-w-[540px] text-[15px] leading-7 text-slate-300 xl:text-[16px]">
            Access your Novera Bank account securely and manage your
            balances, transfers, cards and financial services from one
            trusted digital platform.
          </p>

          <div className="mt-9 grid gap-4 xl:grid-cols-3">
            {AUTH_FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.id}
                  className="rounded-[20px] border border-white/10 bg-white/[0.055] p-4 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.075]"
                >
                  <span className="flex size-10 items-center justify-center rounded-[13px] bg-white/10 text-violet-200">
                    <Icon
                      aria-hidden="true"
                      className="size-5"
                      strokeWidth={1.9}
                    />
                  </span>

                  <h2 className="mt-4 text-[13px] font-bold leading-5 text-white">
                    {feature.title}
                  </h2>

                  <p className="mt-1.5 text-[11px] leading-[18px] text-slate-400">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="relative mt-10 max-w-[520px] overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.06] p-5 shadow-[0_28px_80px_rgba(0,0,0,0.25)] backdrop-blur-xl">
            <div
              aria-hidden="true"
              className="absolute right-[-45px] top-[-55px] size-40 rounded-full bg-violet-500/20 blur-2xl"
            />

            <div className="relative flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-lg">
                <WalletCards
                  aria-hidden="true"
                  className="size-6"
                  strokeWidth={1.9}
                />
              </span>

              <div className="min-w-0">
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-violet-200">
                  One secure account
                </p>

                <p className="mt-1 text-[18px] font-bold tracking-[-0.025em] text-white">
                  Everything you need to bank confidently.
                </p>
              </div>
            </div>

            <div className="relative mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[15px] border border-white/10 bg-black/10 px-3.5 py-3">
                <CreditCard
                  aria-hidden="true"
                  className="size-4 text-blue-300"
                  strokeWidth={2}
                />
                <p className="mt-2 text-[11px] font-semibold text-white">
                  Smart cards
                </p>
              </div>

              <div className="rounded-[15px] border border-white/10 bg-black/10 px-3.5 py-3">
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 text-violet-300"
                  strokeWidth={2}
                />
                <p className="mt-2 text-[11px] font-semibold text-white">
                  Fast transfers
                </p>
              </div>

              <div className="rounded-[15px] border border-white/10 bg-black/10 px-3.5 py-3">
                <Building2
                  aria-hidden="true"
                  className="size-4 text-fuchsia-300"
                  strokeWidth={2}
                />
                <p className="mt-2 text-[11px] font-semibold text-white">
                  Digital banking
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6">
          {TRUST_ITEMS.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-2 text-[10px] font-medium text-slate-400"
            >
              <CheckCircle2
                aria-hidden="true"
                className="size-3.5 text-emerald-300"
                strokeWidth={2}
              />
              {item}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}

function DesktopFormHeader() {
  return (
    <div className="hidden lg:block">
      <div className="flex items-center justify-between gap-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg text-[12px] font-semibold text-slate-500 transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30"
        >
          <span aria-hidden="true">←</span>
          Back to home
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700">
          <BadgeCheck
            aria-hidden="true"
            className="size-3.5"
            strokeWidth={2}
          />
          Protected login
        </span>
      </div>

      <div className="mt-10">
        <span className="flex size-12 items-center justify-center rounded-[16px] bg-gradient-to-br from-blue-600 via-indigo-600 to-fuchsia-600 text-white shadow-[0_14px_30px_rgba(79,70,229,0.22)]">
          <LockKeyhole
            aria-hidden="true"
            className="size-6"
            strokeWidth={2}
          />
        </span>

        <h1 className="mt-6 text-[34px] font-extrabold leading-tight tracking-[-0.04em] text-slate-950">
          Welcome back
        </h1>

        <p className="mt-3 max-w-[470px] text-[14px] leading-6 text-slate-500">
          Log in securely to access your Novera Bank account and
          continue managing your finances.
        </p>
      </div>
    </div>
  );
}

function SocialLoginSection() {
  return (
    <div className="mt-6">
      <div className="relative flex items-center">
        <div className="h-px flex-1 bg-slate-200" />

        <span className="px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
          Or continue with
        </span>

        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="mt-4">
        <SocialLoginButtons />
      </div>
    </div>
  );
}

export default async function LoginPage() {
  const currentSession =
    await getCurrentSession(undefined, {
      touch: false,
      requireVerifiedEmail: true,
      allowedRoles: [
        UserRole.CUSTOMER,
      ],
      allowedStatuses: [
        UserStatus.ACTIVE,
        UserStatus.PENDING_KYC,
      ],
    });

  if (currentSession.authenticated) {
    if (
      currentSession.user.status ===
      UserStatus.PENDING_KYC
    ) {
      redirect("/kyc");
    }

    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.04fr)_minmax(500px,0.96fr)] xl:grid-cols-[minmax(0,1.12fr)_minmax(540px,0.88fr)]">
        <DesktopVisualPanel />

        <section className="relative min-w-0 bg-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-64 bg-[radial-gradient(circle_at_70%_0%,rgba(124,58,237,0.08),transparent_55%)] lg:block"
          />

          <div className="lg:hidden">
            <MobileLoginHeader />
          </div>

          <div className="relative mx-auto w-full max-w-[620px] px-5 pb-8 pt-6 min-[380px]:px-6 sm:px-8 lg:flex lg:min-h-screen lg:max-w-[660px] lg:flex-col lg:justify-center lg:px-12 lg:py-12 xl:px-14">
            <DesktopFormHeader />

            <div className="lg:mt-8">
              <div className="lg:hidden">
                <SecurityBanner
                  variant="compact"
                  eyebrow="Secure account access"
                  title="Your banking information is protected"
                  description="Your connection is encrypted and monitored to keep your account secure."
                />
              </div>

              <div className="mt-6 lg:mt-0">
                <Suspense fallback={<LoginFormFallback />}>
                  <LoginForm
                    endpoint="/api/auth/login"
                    defaultRedirectTo="/dashboard"
                    verificationHref="/verify-email"
                    forgotPasswordHref="/forgot-password"
                    registerHref="/register"
                    showRememberMe
                    showForgotPassword
                    showRegisterLink
                    submitLabel="Log In Securely"
                  />
                </Suspense>
              </div>

              <SocialLoginSection />

              <div className="mt-7 border-t border-slate-100 pt-6">
                <BenefitsSection
                  variant="compact"
                  showHeading={false}
                />
              </div>

              <div className="mt-6">
                <AuthFooter
                  agreementText="By logging in, you acknowledge Novera Bank’s legal terms and privacy practices."
                  legalLinks={[
                    {
                      id: "terms",
                      label: "Terms of Service",
                      href: "/terms",
                    },
                    {
                      id: "privacy",
                      label: "Privacy Policy",
                      href: "/privacy",
                    },
                    {
                      id: "security",
                      label: "Security",
                      href: "/security",
                    },
                  ]}
                  showAgreement
                  showSecurityNotice
                  securityNotice="Secure connection protected with bank-level encryption."
                  showCopyright
                  brandName="Novera Bank"
                  showLanguage={false}
                  variant="compact"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
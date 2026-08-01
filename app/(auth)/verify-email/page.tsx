import {
  AlertTriangle,
  ArrowLeft,
  LockKeyhole,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { MobileHeader } from "@/components/auth/mobile-header";
import { VerificationCodeForm } from "@/components/auth/verification-code-form";

export const metadata: Metadata = {
  title: "Verify Email | Novera Bank",
  description:
    "Verify your email address securely to activate your Novera Bank account.",
  robots: {
    index: false,
    follow: false,
  },
};

type VerifyEmailPageProps = {
  searchParams: Promise<{
    email?: string | string[];
  }>;
};

function normalizeEmailParameter(
  value: string | string[] | undefined,
): string {
  const emailValue = Array.isArray(value)
    ? value[0]
    : value;

  if (!emailValue) {
    return "";
  }

  const normalizedEmail = emailValue
    .trim()
    .toLowerCase();

  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      normalizedEmail,
    )
  ) {
    return "";
  }

  return normalizedEmail;
}

function MissingEmailState() {
  return (
    <section
      aria-labelledby="missing-email-title"
      className="flex w-full flex-1 items-center px-4 py-6 min-[390px]:px-5"
    >
      <div className="w-full rounded-[20px] border border-amber-200 bg-white px-5 py-6 text-center shadow-[0_12px_35px_rgba(15,23,42,0.08)]">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <AlertTriangle
            aria-hidden="true"
            className="size-7"
            strokeWidth={1.9}
          />
        </div>

        <h1
          id="missing-email-title"
          className="mt-4 text-[22px] font-bold leading-tight tracking-[-0.02em] text-slate-950"
        >
          Email address unavailable
        </h1>

        <p className="mx-auto mt-2 max-w-[330px] text-[13px] leading-5 text-slate-600">
          We could not identify the email address linked to
          your registration. Return to the registration page
          and submit your information again.
        </p>

        <Link
          href="/register"
          className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#0B57D0] px-5 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(11,87,208,0.22)] transition-[transform,background-color] duration-200 hover:bg-[#0949B3] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-[18px]"
            strokeWidth={2.2}
          />

          <span>Return to registration</span>
        </Link>
      </div>
    </section>
  );
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const resolvedSearchParams = await searchParams;

  const email = normalizeEmailParameter(
    resolvedSearchParams.email,
  );

  return (
    <main className="min-h-dvh bg-[#F4F7FB]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-white shadow-[0_0_40px_rgba(15,23,42,0.08)]">
        <MobileHeader
          title="Email verification"
          subtitle="Complete this security step to activate your account."
          backHref="/register"
          showBackButton
        />

        {email ? (
          <section
            aria-labelledby="email-verification-title"
            className="w-full flex-1 px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-5 min-[390px]:px-5"
          >
            <h1
              id="email-verification-title"
              className="sr-only"
            >
              Verify your Novera Bank email address
            </h1>

            <VerificationCodeForm
              email={email}
              verifyEndpoint="/api/auth/verify-email"
              resendEndpoint="/api/auth/resend-verification"
              successRedirectTo="/dashboard"
              resendDelaySeconds={60}
              codeLength={6}
            />

            <div className="mt-5 flex items-start justify-center gap-1.5 text-center text-[10px] leading-4 text-slate-400">
              <LockKeyhole
                aria-hidden="true"
                className="mt-px size-3.5 shrink-0"
                strokeWidth={1.9}
              />

              <p>
                Your verification code and personal
                information are protected during transmission.
              </p>
            </div>
          </section>
        ) : (
          <MissingEmailState />
        )}
      </div>
    </main>
  );
}
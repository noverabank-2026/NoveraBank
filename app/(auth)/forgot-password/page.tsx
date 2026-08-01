"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { z } from "zod";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address.")
    .max(
      320,
      "Email address must not exceed 320 characters.",
    )
    .transform((value) => value.toLowerCase()),
});

type ForgotPasswordApiResponse = {
  success?: boolean;
  message?: string;
  code?: string;
  retryAfterSeconds?: number;
  fieldErrors?: {
    email?: string | string[];
  };
};

const DEFAULT_SUCCESS_MESSAGE =
  "If an account exists for this email address, password reset instructions have been sent.";

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function getFirstFieldError(
  value: string | string[] | undefined,
): string | null {
  if (Array.isArray(value)) {
    const firstError = value.find(
      (item) =>
        typeof item === "string" &&
        item.trim().length > 0,
    );

    return firstError ?? null;
  }

  if (
    typeof value === "string" &&
    value.trim().length > 0
  ) {
    return value;
  }

  return null;
}

async function readJsonResponse(
  response: Response,
): Promise<ForgotPasswordApiResponse | null> {
  const contentType =
    response.headers.get("content-type") ?? "";

  if (
    !contentType.includes(
      "application/json",
    )
  ) {
    return null;
  }

  try {
    return (await response.json()) as ForgotPasswordApiResponse;
  } catch {
    return null;
  }
}

function getApiErrorMessage(
  response: ForgotPasswordApiResponse | null,
  status: number,
): string {
  if (
    response?.message &&
    response.message.trim().length > 0
  ) {
    return response.message;
  }

  if (status === 400) {
    return "Please check the email address and try again.";
  }

  if (status === 429) {
    return "Too many password reset requests. Please wait before trying again.";
  }

  if (status >= 500) {
    return "The service is temporarily unavailable. Please try again shortly.";
  }

  return "We could not process your request. Please try again.";
}

function PageLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center text-center"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-violet-100 text-violet-700">
          <LoaderCircle
            aria-hidden="true"
            className="size-6 animate-spin"
            strokeWidth={2}
          />
        </span>

        <p className="mt-4 text-sm font-semibold text-slate-900">
          Loading secure recovery
        </p>
      </div>
    </main>
  );
}

function BrandLogo() {
  return (
    <Link
      href="/"
      aria-label="Go to Novera Bank home page"
      className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
    >
      <span className="flex size-11 items-center justify-center rounded-[14px] border border-white/15 bg-white/10 text-white backdrop-blur">
        <KeyRound
          aria-hidden="true"
          className="size-6"
          strokeWidth={2}
        />
      </span>

      <span className="leading-none">
        <span className="block text-[21px] font-extrabold tracking-[-0.035em] text-white">
          NOVERA
        </span>

        <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.22em] text-white/60">
          Digital Bank
        </span>
      </span>
    </Link>
  );
}

function RecoveryVisualPanel() {
  const securityItems = [
    {
      title: "Secure reset instructions",
      description:
        "Recovery details are sent only to the email address linked to your account.",
    },
    {
      title: "Time-limited access",
      description:
        "Password reset links expire automatically for your protection.",
    },
    {
      title: "One-time use",
      description:
        "Each valid recovery link can only be used once.",
    },
  ] as const;

  return (
    <aside className="relative hidden min-h-screen overflow-hidden bg-slate-950 lg:flex lg:flex-col">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(124,58,237,0.34),transparent_33%),radial-gradient(circle_at_88%_30%,rgba(37,99,235,0.24),transparent_35%),radial-gradient(circle_at_52%_92%,rgba(217,70,239,0.16),transparent_38%)]"
      />

      <div
        aria-hidden="true"
        className="absolute -left-28 top-24 size-[410px] rounded-full border border-white/10"
      />

      <div
        aria-hidden="true"
        className="absolute -left-14 top-40 size-[300px] rounded-full border border-white/[0.07]"
      />

      <div
        aria-hidden="true"
        className="absolute -right-24 bottom-[-80px] size-[420px] rounded-full bg-violet-600/10 blur-3xl"
      />

      <div className="relative z-10 flex min-h-screen flex-col px-10 py-10 xl:px-14">
        <div className="flex items-center justify-between gap-5">
          <BrandLogo />

          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/10 px-3 py-2 text-[11px] font-semibold text-emerald-200 backdrop-blur">
            <LockKeyhole
              aria-hidden="true"
              className="size-3.5"
              strokeWidth={2}
            />

            Secure recovery
          </span>
        </div>

        <div className="my-auto max-w-[580px] py-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-100 backdrop-blur">
            <ShieldCheck
              aria-hidden="true"
              className="size-3.5"
              strokeWidth={2}
            />

            Protected account access
          </span>

          <h1 className="mt-7 text-[46px] font-extrabold leading-[1.06] tracking-[-0.045em] text-white xl:text-[56px]">
            Recover your access.
            <span className="block bg-gradient-to-r from-blue-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              Keep your account secure.
            </span>
          </h1>

          <p className="mt-6 max-w-[530px] text-[15px] leading-7 text-slate-300 xl:text-base">
            Reset your Novera Bank password through a simple and secure
            recovery process.
          </p>

          <div className="mt-10 space-y-4">
            {securityItems.map((item) => (
              <article
                key={item.title}
                className="flex items-start gap-4 rounded-[18px] border border-white/10 bg-white/[0.055] px-4 py-4 backdrop-blur"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-300/10 text-emerald-300">
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={2}
                  />
                </span>

                <div>
                  <h2 className="text-sm font-semibold text-white">
                    {item.title}
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <p className="border-t border-white/10 pt-6 text-xs leading-5 text-slate-500">
          Novera Bank will never ask for your password, card PIN or full
          security credentials by email.
        </p>
      </div>
    </aside>
  );
}

function MobileHeader() {
  return (
    <div className="relative overflow-hidden bg-slate-950 px-5 pb-8 pt-5 lg:hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(124,58,237,0.34),transparent_38%),radial-gradient(circle_at_90%_30%,rgba(37,99,235,0.22),transparent_38%)]"
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/login"
            aria-label="Return to login"
            className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-5"
              strokeWidth={2}
            />
          </Link>

          <BrandLogo />

          <span className="flex size-10 items-center justify-center rounded-full border border-emerald-300/15 bg-emerald-300/10 text-emerald-200">
            <LockKeyhole
              aria-hidden="true"
              className="size-4"
              strokeWidth={2}
            />
          </span>
        </div>

        <div className="mt-8 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-[18px] bg-white/10 text-white backdrop-blur">
            <KeyRound
              aria-hidden="true"
              className="size-7"
              strokeWidth={2}
            />
          </span>

          <h1 className="mt-4 text-[27px] font-extrabold tracking-[-0.04em] text-white">
            Reset your password
          </h1>

          <p className="mx-auto mt-2 max-w-[340px] text-xs leading-5 text-slate-300">
            Recover access to your Novera Bank account securely.
          </p>
        </div>
      </div>
    </div>
  );
}

function RecoveryFooter() {
  return (
    <footer className="mt-7 text-center">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs font-medium text-slate-500">
        <Link
          href="/terms"
          className="rounded transition hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30"
        >
          Terms of Service
        </Link>

        <span
          aria-hidden="true"
          className="text-slate-300"
        >
          •
        </span>

        <Link
          href="/privacy"
          className="rounded transition hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30"
        >
          Privacy Policy
        </Link>

        <span
          aria-hidden="true"
          className="text-slate-300"
        >
          •
        </span>

        <Link
          href="/security"
          className="rounded transition hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30"
        >
          Security
        </Link>
      </div>

      <p className="mt-3 text-[11px] text-slate-400">
        © {new Date().getFullYear()} Novera Bank. All rights reserved.
      </p>
    </footer>
  );
}

function SuccessState({
  email,
  message,
  onReset,
}: {
  email: string;
  message: string;
  onReset: () => void;
}) {
  return (
    <div className="w-full max-w-[500px]">
      <Link
        href="/login"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30"
      >
        <ArrowLeft
          aria-hidden="true"
          className="size-4"
          strokeWidth={2}
        />

        Back to login
      </Link>

      <section className="mt-7 rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] sm:p-8">
        <span className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2
            aria-hidden="true"
            className="size-8"
            strokeWidth={2}
          />
        </span>

        <h1 className="mt-6 text-[30px] font-extrabold tracking-[-0.04em] text-slate-950">
          Check your email
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {message}
        </p>

        <div className="mt-5 rounded-[15px] border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.11em] text-slate-400">
            Email address
          </p>

          <p className="mt-1 break-all text-sm font-semibold text-slate-900">
            {email}
          </p>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-[15px] border border-violet-100 bg-violet-50 px-4 py-4">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-violet-700"
            strokeWidth={2}
          />

          <div>
            <p className="text-sm font-semibold text-violet-950">
              Secure password recovery
            </p>

            <p className="mt-1 text-xs leading-5 text-violet-800/75">
              The reset link will expire automatically and can only be
              used once.
            </p>
          </div>
        </div>

        <Link
          href="/login"
          className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 px-5 text-base font-semibold text-white shadow-[0_14px_30px_rgba(79,70,229,0.24)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
        >
          Return to login

          <ArrowRight
            aria-hidden="true"
            className="size-5"
            strokeWidth={2}
          />
        </Link>

        <button
          type="button"
          onClick={onReset}
          className="mt-3 flex min-h-11 w-full items-center justify-center rounded-xl text-sm font-semibold text-violet-700 transition hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30"
        >
          Send another request
        </button>
      </section>

      <RecoveryFooter />
    </div>
  );
}

function ForgotPasswordContent() {
  const searchParams = useSearchParams();

  const [email, setEmail] =
    useState("");

  const [emailError, setEmailError] =
    useState<string | null>(null);

  const [generalError, setGeneralError] =
    useState<string | null>(null);

  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  useEffect(() => {
    const emailFromUrl =
      searchParams.get("email");

    if (emailFromUrl) {
      setEmail(
        normalizeEmail(emailFromUrl),
      );
    }
  }, [searchParams]);

  function clearMessages(): void {
    setEmailError(null);
    setGeneralError(null);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    clearMessages();

    const validationResult =
      forgotPasswordSchema.safeParse({
        email,
      });

    if (!validationResult.success) {
      const firstIssue =
        validationResult.error.issues.find(
          (issue) =>
            issue.path[0] === "email",
        );

      setEmailError(
        firstIssue?.message ??
          "Please enter a valid email address.",
      );

      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        "/api/auth/forgot-password",
        {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",

          headers: {
            Accept: "application/json",
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            email:
              validationResult.data.email,
          }),
        },
      );

      const responseData =
        await readJsonResponse(response);

      const serverEmailError =
        getFirstFieldError(
          responseData?.fieldErrors?.email,
        );

      if (!response.ok) {
        if (serverEmailError) {
          setEmailError(
            serverEmailError,
          );

          return;
        }

        setGeneralError(
          getApiErrorMessage(
            responseData,
            response.status,
          ),
        );

        return;
      }

      setEmail(
        validationResult.data.email,
      );

      setSuccessMessage(
        responseData?.message ??
          DEFAULT_SUCCESS_MESSAGE,
      );
    } catch {
      setGeneralError(
        "A network error occurred. Check your internet connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (successMessage) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(500px,0.82fr)]">
          <RecoveryVisualPanel />

          <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
            <SuccessState
              email={email}
              message={successMessage}
              onReset={() => {
                setSuccessMessage(null);
                setGeneralError(null);
                setEmailError(null);
              }}
            />
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(500px,0.82fr)]">
        <RecoveryVisualPanel />

        <section className="relative min-h-screen overflow-hidden bg-slate-50">
          <MobileHeader />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-72 bg-[radial-gradient(circle_at_70%_0%,rgba(124,58,237,0.08),transparent_55%)] lg:block"
          />

          <div className="relative flex min-h-[calc(100vh-240px)] items-center justify-center px-5 py-8 sm:px-8 lg:min-h-screen lg:px-12 lg:py-10">
            <div className="w-full max-w-[500px]">
              <div className="hidden items-center justify-between gap-4 lg:flex">
                <Link
                  href="/login"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30"
                >
                  <ArrowLeft
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={2}
                  />

                  Back to login
                </Link>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-700">
                  <LockKeyhole
                    aria-hidden="true"
                    className="size-3.5"
                    strokeWidth={2}
                  />

                  Secure recovery
                </span>
              </div>

              <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_22px_70px_rgba(15,23,42,0.08)] min-[380px]:p-6 sm:p-8 lg:mt-7">
                <div className="hidden lg:block">
                  <span className="flex size-14 items-center justify-center rounded-[18px] bg-gradient-to-br from-blue-600 via-indigo-600 to-fuchsia-600 text-white shadow-[0_14px_30px_rgba(79,70,229,0.22)]">
                    <KeyRound
                      aria-hidden="true"
                      className="size-7"
                      strokeWidth={2}
                    />
                  </span>

                  <h1 className="mt-6 text-[34px] font-extrabold leading-tight tracking-[-0.04em] text-slate-950">
                    Forgot your password?
                  </h1>

                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    Enter the email address linked to your Novera Bank
                    account. We will send you secure reset instructions.
                  </p>
                </div>

                <div className="lg:hidden">
                  <h2 className="text-[22px] font-extrabold tracking-[-0.03em] text-slate-950">
                    Enter your email address
                  </h2>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    We will send you instructions to create a new password.
                  </p>
                </div>

                {generalError ? (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="mt-5 rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium leading-5 text-red-700"
                  >
                    {generalError}
                  </div>
                ) : null}

                <form
                  noValidate
                  onSubmit={handleSubmit}
                  className="mt-6"
                >
                  <div>
                    <label
                      htmlFor="forgot-password-email"
                      className="mb-2 block text-sm font-semibold text-slate-950"
                    >
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 ${
                          emailError
                            ? "text-red-500"
                            : "text-violet-600"
                        }`}
                        strokeWidth={1.9}
                      />

                      <input
                        id="forgot-password-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        value={email}
                        disabled={isSubmitting}
                        placeholder="Enter your email address"
                        aria-invalid={
                          emailError
                            ? true
                            : undefined
                        }
                        aria-describedby={
                          emailError
                            ? "forgot-password-email-error"
                            : "forgot-password-email-help"
                        }
                        onChange={(event) => {
                          setEmail(
                            event.target.value,
                          );

                          clearMessages();
                        }}
                        className={`h-14 w-full rounded-[14px] border bg-white pl-12 pr-4 text-sm font-medium text-slate-950 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
                          emailError
                            ? "border-red-500 focus:border-red-500 focus:ring-red-500/15"
                            : "border-slate-300 hover:border-slate-400 focus:border-violet-500 focus:ring-violet-500/15"
                        }`}
                      />
                    </div>

                    {emailError ? (
                      <p
                        id="forgot-password-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium leading-5 text-red-600"
                      >
                        {emailError}
                      </p>
                    ) : (
                      <p
                        id="forgot-password-email-help"
                        className="mt-1.5 text-xs leading-5 text-slate-500"
                      >
                        Use the email address registered with your Novera
                        Bank account.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 px-5 text-base font-semibold text-white shadow-[0_14px_30px_rgba(79,70,229,0.24)] transition hover:brightness-105 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle
                          aria-hidden="true"
                          className="size-5 animate-spin"
                          strokeWidth={2}
                        />

                        Sending securely…
                      </>
                    ) : (
                      <>
                        Send Reset Instructions

                        <ArrowRight
                          aria-hidden="true"
                          className="size-5"
                          strokeWidth={2}
                        />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 flex items-start gap-3 rounded-[15px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <ShieldCheck
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-emerald-700"
                    strokeWidth={2}
                  />

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Your privacy is protected
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      We do not reveal whether an email address is registered
                      with Novera Bank.
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-5 text-center">
                  <p className="text-xs text-slate-500">
                    Remember your password?
                  </p>

                  <Link
                    href="/login"
                    className="mt-2 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30"
                  >
                    Return to login

                    <ArrowRight
                      aria-hidden="true"
                      className="size-4"
                      strokeWidth={2}
                    />
                  </Link>
                </div>
              </section>

              <RecoveryFooter />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ForgotPasswordContent />
    </Suspense>
  );
}
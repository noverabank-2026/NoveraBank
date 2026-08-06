"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
  Mail,
  Phone,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";

import useProfile from "@/hooks/profile/use-profile";
import useUpdateContact from "@/hooks/profile/use-update-contact";

export default function EditContactPage() {
  const { profile, loading, error: profileError, reload } =
    useProfile();

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] =
    useState("");

  const {
    updateContact,
    submitting,
    success,
    error,
    result,
    reset,
  } = useUpdateContact({
    onSuccess: async () => {
      await reload();
    },
  });

  useEffect(() => {
    if (!profile) {
      return;
    }

    setEmail(profile.identity.email);
    setPhone(profile.identity.phone ?? "");
    setPhoneCountryCode(
      profile.identity.phoneCountryCode ?? "",
    );
  }, [profile]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    reset();

    await updateContact({
      email: email.trim(),
      phone: phone.trim() || null,
      phoneCountryCode:
        phoneCountryCode.trim() || null,
    });
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <header className="mb-6 flex items-center gap-3">
          <Link
            href="/profile"
            aria-label="Back to profile"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-5" />
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
              Profile
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              Edit contact information
            </h1>
          </div>
        </header>

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-12 rounded-xl bg-slate-100" />
              <div className="h-12 rounded-xl bg-slate-100" />
              <div className="h-12 rounded-xl bg-slate-100" />
            </div>
          ) : null}

          {!loading && profileError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {profileError}
            </div>
          ) : null}

          {!loading && profile ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="text-sm font-semibold text-slate-800"
                >
                  Email address
                </label>
                <div className="relative mt-2">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    autoComplete="email"
                    required
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  A verification code will be sent when you change your email.
                </p>
              </div>

              <div>
                <label
                  htmlFor="phoneCountryCode"
                  className="text-sm font-semibold text-slate-800"
                >
                  Dialing code
                </label>
                <input
                  id="phoneCountryCode"
                  type="text"
                  value={phoneCountryCode}
                  onChange={(event) =>
                    setPhoneCountryCode(event.target.value)
                  }
                  placeholder="+49"
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="text-sm font-semibold text-slate-800"
                >
                  Phone number
                </label>
                <div className="relative mt-2">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) =>
                      setPhone(event.target.value)
                    }
                    autoComplete="tel"
                    placeholder="+491234567890"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {error}
                </div>
              ) : null}

              {success && result ? (
                <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  <div>
                    <p className="font-semibold">
                      {result.message}
                    </p>
                    {result.emailVerificationRequired ? (
                      <p className="mt-1">
                        Check the new email address for the verification code.
                      </p>
                    ) : null}
                    {result.phoneVerificationRequired ? (
                      <p className="mt-1">
                        Complete phone verification to secure the new number.
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save contact information"
                )}
              </button>
            </form>
          ) : null}
        </section>
      </div>
    </main>
  );
}

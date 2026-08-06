"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  Settings,
} from "lucide-react";

import AddressInformation from "@/components/profile/address-information";
import ContactInformation from "@/components/profile/contact-information";
import LogoutCard from "@/components/profile/logout-card";
import PersonalInformation from "@/components/profile/personal-information";
import ProfileCard from "@/components/profile/profile-card";
import SecurityCard from "@/components/profile/security-card";
import useProfile from "@/hooks/profile/use-profile";

function ProfileLoadingState() {
  return (
    <div className="space-y-5" aria-busy="true">
      <div className="h-56 animate-pulse rounded-[28px] bg-slate-200" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-[24px] bg-slate-200" />
        <div className="h-80 animate-pulse rounded-[24px] bg-slate-200" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-[24px] bg-slate-200" />
        <div className="h-64 animate-pulse rounded-[24px] bg-slate-200" />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const {
    profile,
    loading,
    refreshing,
    error,
    reload,
  } = useProfile();

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Back to dashboard"
              className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <ArrowLeft className="size-5" />
            </Link>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
                Novera Bank
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                Profile
              </h1>
            </div>
          </div>

          <button
            type="button"
            disabled={loading || refreshing}
            onClick={() => void reload()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={[
                "size-4",
                refreshing ? "animate-spin" : "",
              ].join(" ")}
            />
            Refresh
          </button>
        </header>

        {loading ? <ProfileLoadingState /> : null}

        {!loading && error ? (
          <section className="rounded-[24px] border border-rose-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <AlertCircle className="size-5" />
              </span>

              <div className="min-w-0">
                <h2 className="font-bold text-slate-950">
                  Profile unavailable
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => void reload()}
                  className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
                >
                  <RefreshCw className="size-4" />
                  Try again
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {!loading && profile ? (
          <div className="space-y-5">
            <ProfileCard
              identity={profile.identity}
              avatarUrl={profile.customerProfile?.avatarUrl}
              kyc={profile.kyc}
            />

            <div className="grid gap-5 lg:grid-cols-2">
              <PersonalInformation
                identity={profile.identity}
                customerProfile={profile.customerProfile}
              />

              <ContactInformation identity={profile.identity} />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <AddressInformation
                primaryAddress={profile.primaryAddress}
                customerProfile={profile.customerProfile}
              />

              <SecurityCard security={profile.security} />
            </div>

            {profile.primaryAccount ? (
              <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-950">
                      Primary account
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Your main Novera Bank account information.
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                    <Settings className="size-3.5" />
                    {profile.primaryAccount.status}
                  </span>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      IBAN
                    </p>
                    <p className="mt-2 break-all font-mono text-sm font-bold text-slate-900">
                      {profile.primaryAccount.iban ?? "Not available"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Available balance
                    </p>
                    <p className="mt-2 text-lg font-bold text-slate-900">
                      {new Intl.NumberFormat("en-IE", {
                        style: "currency",
                        currency: profile.primaryAccount.currency,
                      }).format(
                        Number(profile.primaryAccount.availableBalance),
                      )}
                    </p>
                  </div>
                </div>
              </section>
            ) : null}

            <LogoutCard />
          </div>
        ) : null}
      </div>
    </main>
  );
}

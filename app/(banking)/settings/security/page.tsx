"use client";

import {
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import SecuritySettingsCard from "@/components/settings/security-settings-card";
import SettingsHeader from "@/components/settings/settings-header";
import useSettings from "@/hooks/settings/use-settings";

export default function SettingsSecurityPage() {
  const {
    profile,
    loading,
    error,
    reload,
  } = useSettings();

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl items-center justify-center">
          <LoaderCircle
            className="size-8 animate-spin text-violet-600"
            aria-label="Loading security settings"
          />
        </div>
      </main>
    );
  }

  if (!profile || error) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="mx-auto w-full max-w-2xl">
          <SettingsHeader
            title="Security"
            subtitle="Manage your password and verification."
            backHref="/settings"
          />

          <section className="mt-6 rounded-[24px] border border-rose-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 size-5 shrink-0 text-rose-600"
                aria-hidden="true"
              />

              <div>
                <h2 className="font-bold text-slate-950">
                  Security settings unavailable
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {error ||
                    "Your security settings could not be loaded."}
                </p>

                <button
                  type="button"
                  onClick={() => void reload()}
                  className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
                >
                  Try again
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <SettingsHeader
          title="Security"
          subtitle="Manage your password and verification."
          backHref="/settings"
        />

        <div className="mt-6">
          <SecuritySettingsCard profile={profile} />
        </div>
      </div>
    </main>
  );
}

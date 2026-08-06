"use client";

import {
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import PreferencesForm from "@/components/settings/preferences-form";
import SettingsHeader from "@/components/settings/settings-header";
import useSettings from "@/hooks/settings/use-settings";

export default function SettingsPreferencesPage() {
  const {
    preferences,
    loading,
    error,
    reload,
    updateLocalPreferences,
  } = useSettings();

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl items-center justify-center">
          <LoaderCircle
            className="size-8 animate-spin text-violet-600"
            aria-label="Loading preferences"
          />
        </div>
      </main>
    );
  }

  if (!preferences || error) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="mx-auto w-full max-w-2xl">
          <SettingsHeader
            title="Preferences"
            subtitle="Manage your language and timezone."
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
                  Preferences unavailable
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {error ||
                    "Your preferences could not be loaded."}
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
          title="Preferences"
          subtitle="Manage your language and timezone."
          backHref="/settings"
        />

        <div className="mt-6">
          <PreferencesForm
            initialPreferences={preferences}
            onUpdated={updateLocalPreferences}
          />
        </div>
      </div>
    </main>
  );
}

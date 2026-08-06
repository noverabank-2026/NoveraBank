"use client";

import {
  AlertCircle,
  Bell,
  ChevronRight,
  Headphones,
  LoaderCircle,
  RefreshCw,
  Settings2,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import LegalSettingsCard from "@/components/settings/legal-settings-card";
import SecuritySettingsCard from "@/components/settings/security-settings-card";
import SettingsHeader from "@/components/settings/settings-header";
import SettingsLogoutButton from "@/components/settings/settings-logout-button";
import SettingsNavigationItem from "@/components/settings/settings-navigation-item";
import SettingsProfileCard from "@/components/settings/settings-profile-card";
import SettingsSection from "@/components/settings/settings-section";
import useSettings from "@/hooks/settings/use-settings";
import {
  SETTINGS_NAVIGATION_LINKS,
} from "@/lib/settings/constants";

export default function SettingsPageClient() {
  const {
    settings,
    loading,
    refreshing,
    error,
    reload,
  } = useSettings();

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center">
          <LoaderCircle
            className="size-8 animate-spin text-violet-600"
            aria-label="Loading settings"
          />
        </div>
      </main>
    );
  }

  if (!settings || error) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="mx-auto w-full max-w-3xl">
          <SettingsHeader
            title="Settings"
            subtitle="Manage your Novera Bank preferences."
          />

          <section className="mt-6 rounded-[24px] border border-rose-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 size-5 shrink-0 text-rose-600"
                aria-hidden="true"
              />

              <div>
                <h2 className="font-bold text-slate-950">
                  Settings unavailable
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {error || "The settings could not be loaded."}
                </p>

                <button
                  type="button"
                  onClick={() => void reload()}
                  className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
                >
                  <RefreshCw
                    className="size-4"
                    aria-hidden="true"
                  />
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
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <SettingsHeader
              title="Settings"
              subtitle="Manage your account preferences and security."
            />
          </div>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void reload()}
            aria-label="Refresh settings"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={[
                "size-4",
                refreshing ? "animate-spin" : "",
              ].join(" ")}
              aria-hidden="true"
            />
          </button>
        </div>

        <SettingsProfileCard
          profile={settings.profile}
        />

        <SettingsSection title="Account">
          <SettingsNavigationItem
            href={SETTINGS_NAVIGATION_LINKS.profile}
            title="Profile"
            description="View and update your personal information."
            icon={UserRound}
          />

          <SettingsNavigationItem
            href={SETTINGS_NAVIGATION_LINKS.preferences}
            title="Preferences"
            description={`Language: English · Timezone: ${settings.preferences.timezone}`}
            icon={Settings2}
          />

          <SettingsNavigationItem
            href={SETTINGS_NAVIGATION_LINKS.notifications}
            title="Notifications"
            description="Notification preferences are not available yet."
            icon={Bell}
          />
        </SettingsSection>

        <SecuritySettingsCard
          profile={settings.profile}
        />

        <SettingsSection title="Help">
          <SettingsNavigationItem
            href={SETTINGS_NAVIGATION_LINKS.support}
            title="Help & Support"
            description="Contact Novera Support securely."
            icon={Headphones}
          />

          <SettingsNavigationItem
            href="/kyc"
            title="Verification"
            description="Review your identity verification."
            icon={ShieldCheck}
          />
        </SettingsSection>

        <LegalSettingsCard />

        <SettingsLogoutButton />
      </div>
    </main>
  );
}

import type {
  Metadata,
} from "next";

import NotificationSettingsForm from "@/components/settings/notification-settings-form";
import SettingsHeader from "@/components/settings/settings-header";

export const metadata: Metadata = {
  title: "Notification Settings | Novera Bank",
  description:
    "Manage your Novera Bank notification preferences.",
};

export default function SettingsNotificationsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <SettingsHeader
          title="Notifications"
          subtitle="Manage how Novera Bank contacts you."
          backHref="/settings"
        />

        <div className="mt-6">
          <NotificationSettingsForm />
        </div>
      </div>
    </main>
  );
}

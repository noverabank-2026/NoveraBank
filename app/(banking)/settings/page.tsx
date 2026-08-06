import type {
  Metadata,
} from "next";

import SettingsPageClient from "@/components/settings/settings-page-client";

export const metadata: Metadata = {
  title: "Settings | Novera Bank",
  description:
    "Manage your Novera Bank profile, preferences, security and support access.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function SettingsPage() {
  return <SettingsPageClient />;
}

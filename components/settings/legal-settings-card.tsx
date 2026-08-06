"use client";

import {
  FileText,
  Scale,
} from "lucide-react";

import SettingsNavigationItem from "@/components/settings/settings-navigation-item";
import SettingsSection from "@/components/settings/settings-section";
import {
  SETTINGS_LEGAL_LINKS,
} from "@/lib/settings/constants";

export default function LegalSettingsCard() {
  return (
    <SettingsSection title="Legal">
      <SettingsNavigationItem
        href={SETTINGS_LEGAL_LINKS.privacy}
        title="Privacy Policy"
        description="Read how Novera Bank handles your data."
        icon={FileText}
      />

      <SettingsNavigationItem
        href={SETTINGS_LEGAL_LINKS.terms}
        title="Terms and Conditions"
        description="Review the terms governing your account."
        icon={Scale}
      />
    </SettingsSection>
  );
}

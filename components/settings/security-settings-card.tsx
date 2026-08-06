"use client";

import {
  BadgeCheck,
  KeyRound,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import SettingsNavigationItem from "@/components/settings/settings-navigation-item";
import SettingsSection from "@/components/settings/settings-section";
import type {
  SettingsProfileSummary,
} from "@/lib/settings/types";

type SecuritySettingsCardProps = {
  profile: SettingsProfileSummary;
};

export default function SecuritySettingsCard({
  profile,
}: SecuritySettingsCardProps) {
  return (
    <SettingsSection
      title="Security"
      description="Manage your password and account verification."
    >
      <SettingsNavigationItem
        href="/profile/change-password"
        title="Change password"
        description="Update your Novera Bank password."
        icon={KeyRound}
      />

      <SettingsNavigationItem
        href="/profile/edit-contact"
        title="Email verification"
        description={
          profile.emailVerifiedAt
            ? "Your email address is verified."
            : "Verify your email address."
        }
        icon={BadgeCheck}
      />

      <SettingsNavigationItem
        href="/profile/edit-contact"
        title="Phone verification"
        description={
          profile.phoneVerifiedAt
            ? "Your phone number is verified."
            : "Verify your phone number."
        }
        icon={Smartphone}
      />

      <SettingsNavigationItem
        href="/kyc"
        title="Identity verification"
        description="Review your KYC verification status."
        icon={ShieldCheck}
      />
    </SettingsSection>
  );
}

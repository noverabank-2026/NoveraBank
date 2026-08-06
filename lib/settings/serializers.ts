import {
  SETTINGS_DEFAULT_LANGUAGE,
  SETTINGS_DEFAULT_TIMEZONE,
} from "@/lib/settings/constants";
import {
  buildSettingsFullName,
} from "@/lib/settings/types";
import type {
  SettingsPreferences,
  SettingsProfileSummary,
} from "@/lib/settings/types";

export function serializeSettingsProfile(input: {
  id: string;
  publicId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  status: SettingsProfileSummary["status"];
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
}): SettingsProfileSummary {
  return {
    id: input.id,
    publicId: input.publicId,
    firstName: input.firstName,
    middleName: input.middleName,
    lastName: input.lastName,
    fullName: buildSettingsFullName(input),
    email: input.email,
    avatarUrl: input.avatarUrl,
    status: input.status,
    emailVerifiedAt:
      input.emailVerifiedAt?.toISOString() ?? null,
    phoneVerifiedAt:
      input.phoneVerifiedAt?.toISOString() ?? null,
  };
}

export function serializeSettingsPreferences(input: {
  preferredLanguage?: string | null;
  timezone?: string | null;
}): SettingsPreferences {
  return {
    preferredLanguage:
      input.preferredLanguage?.trim() ||
      SETTINGS_DEFAULT_LANGUAGE,
    timezone:
      input.timezone?.trim() ||
      SETTINGS_DEFAULT_TIMEZONE,
  };
}

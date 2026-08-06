import type { UserStatus } from "@prisma/client";

export type SettingsLanguageCode = "en";

export type SettingsProfileSummary = {
  id: string;
  publicId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  status: UserStatus;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
};

export type SettingsPreferences = {
  preferredLanguage: string;
  timezone: string;
};

export type SettingsResponse = {
  success: true;
  settings: {
    profile: SettingsProfileSummary;
    preferences: SettingsPreferences;
  };
};

export type UpdateSettingsPreferencesInput = {
  preferredLanguage: SettingsLanguageCode;
  timezone: string;
};

export type UpdateSettingsPreferencesResult = {
  success: true;
  preferences: SettingsPreferences;
  message: string;
};

export type SettingsErrorCode =
  | "UNAUTHORIZED"
  | "USER_NOT_FOUND"
  | "PROFILE_NOT_FOUND"
  | "VALIDATION_ERROR"
  | "SETTINGS_UPDATE_FAILED";

export class SettingsError extends Error {
  readonly code: SettingsErrorCode;
  readonly status: number;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(
    code: SettingsErrorCode,
    message: string,
    status = 400,
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "SettingsError";
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function buildSettingsFullName(input: {
  firstName: string;
  middleName?: string | null;
  lastName: string;
}): string {
  return [input.firstName, input.middleName, input.lastName]
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    )
    .map((value) => value.trim())
    .join(" ");
}

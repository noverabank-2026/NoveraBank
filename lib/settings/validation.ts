import { z } from "zod";

import {
  SETTINGS_SUPPORTED_LANGUAGES,
  SETTINGS_TIMEZONES,
} from "@/lib/settings/constants";

const supportedLanguageCodes =
  SETTINGS_SUPPORTED_LANGUAGES.map(
    (language) => language.code,
  ) as ["en"];

export const settingsLanguageSchema = z.enum(
  supportedLanguageCodes,
);

export const settingsTimezoneSchema = z
  .string()
  .trim()
  .min(1, "Select a timezone.")
  .refine(
    (value) =>
      (SETTINGS_TIMEZONES as readonly string[]).includes(value),
    { message: "Select a supported timezone." },
  );

export const updateSettingsPreferencesSchema = z
  .object({
    preferredLanguage: settingsLanguageSchema,
    timezone: settingsTimezoneSchema,
  })
  .strict();

export type UpdateSettingsPreferencesValues =
  z.infer<typeof updateSettingsPreferencesSchema>;

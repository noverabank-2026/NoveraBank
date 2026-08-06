export const SETTINGS_SUPPORTED_LANGUAGES = [
  { code: "en", label: "English" },
] as const;

export const SETTINGS_DEFAULT_LANGUAGE = "en";
export const SETTINGS_DEFAULT_TIMEZONE = "Europe/Berlin";

export const SETTINGS_TIMEZONES = [
  "Europe/Berlin",
  "Europe/Paris",
  "Europe/London",
  "Europe/Rome",
  "Europe/Madrid",
  "Europe/Amsterdam",
  "Europe/Brussels",
  "Europe/Vienna",
  "Europe/Zurich",
  "America/New_York",
  "America/Toronto",
  "America/Chicago",
  "America/Los_Angeles",
  "Asia/Dubai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Asia/Hong_Kong",
] as const;

export const SETTINGS_LEGAL_LINKS = {
  privacy: "/privacy",
  terms: "/terms",
} as const;

export const SETTINGS_NAVIGATION_LINKS = {
  profile: "/profile",
  preferences: "/settings/preferences",
  notifications: "/settings/notifications",
  security: "/settings/security",
  support: "/support",
} as const;

export const siteConfig = {
  // --------------------------------------------------------------------------
  // Application
  // --------------------------------------------------------------------------
  name: "Novera Bank",
  shortName: "NOVERA",

  description:
    "Premium digital banking platform for secure accounts, international transfers, cards, payments, and loans.",

  version: "1.0.0",

  // --------------------------------------------------------------------------
  // URLs
  // --------------------------------------------------------------------------
  domain: "noverabank.com",

  url:
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000",

  appUrl:
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000",

  // --------------------------------------------------------------------------
  // Language
  // --------------------------------------------------------------------------
  language: "en",

  locale: "en_US",

  timezone: "Europe/Vilnius",

  // --------------------------------------------------------------------------
  // Branding
  // --------------------------------------------------------------------------
  assets: {
    logo: "/logo.png",
    favicon: "/favicon.png",
  },

  colors: {
    primary: "#0874EF",
    secondary: "#0B2850",
    emerald: "#12B76A",
    navy: "#061226",
    white: "#FFFFFF",
  },

  // --------------------------------------------------------------------------
  // Company
  // --------------------------------------------------------------------------
  company: {
    legalName: "Novera Bank",

    supportEmail: "support@noverabank.com",

    securityEmail: "security@noverabank.com",

    noReplyEmail: "noreply@noverabank.com",

    website: "https://noverabank.com",
  },

  // --------------------------------------------------------------------------
  // Social
  // --------------------------------------------------------------------------
  social: {
    x: "",
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
  },

  // --------------------------------------------------------------------------
  // Banking
  // --------------------------------------------------------------------------
  banking: {
    defaultCurrency: "EUR",

    supportedCurrencies: [
      "EUR",
      "USD",
      "GBP",
      "CHF",
      "CAD",
      "AUD",
      "JPY",
      "SGD",
    ],

    defaultCountry: "LT",

    ibanIssuingCountry: "LT",
  },

  // --------------------------------------------------------------------------
  // Security
  // --------------------------------------------------------------------------
  security: {
    passwordMinLength: 12,

    sessionDurationDays: 30,

    emailVerificationMinutes: 10,

    maxLoginAttempts: 5,
  },
} as const;

export type SiteConfig = typeof siteConfig;
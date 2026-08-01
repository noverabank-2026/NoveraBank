export type SupportedRegion =
  | "EUROPE"
  | "NORTH_AMERICA"
  | "ASIA";

export type CountryCode = string;

export type Country = {
  /**
   * English country name displayed in the application.
   */
  name: string;

  /**
   * ISO 3166-1 alpha-2 country code.
   *
   * Examples:
   * US, DE, FR, JP
   */
  code: CountryCode;

  /**
   * International telephone dialing code.
   *
   * Examples:
   * +1, +33, +49
   */
  dialCode: string;

  /**
   * Country flag displayed in selectors.
   */
  flag: string;

  /**
   * Market region supported by Novera Bank.
   */
  region: SupportedRegion;

  /**
   * Example shown in the phone-number input.
   */
  phonePlaceholder: string;

  /**
   * Minimum number of national phone digits.
   *
   * The international dialing code is not included.
   */
  phoneMinLength: number;

  /**
   * Maximum number of national phone digits.
   *
   * The international dialing code is not included.
   */
  phoneMaxLength: number;

  /**
   * Example shown in the postal-code input.
   */
  postalCodePlaceholder: string;

  /**
   * Optional regular expression used for basic postal-code validation.
   *
   * This is stored as text so the country configuration remains serializable.
   */
  postalCodePattern?: string;

  /**
   * Browser locale commonly associated with the country.
   *
   * Examples:
   * en-US, de-DE, fr-FR
   */
  locale: string;
};

export type CountryDetectionSource =
  | "ip"
  | "header"
  | "geolocation"
  | "browser-locale"
  | "default"
  | "manual";

export type CountryDetectionResult = {
  countryCode: CountryCode | null;
  source: CountryDetectionSource;
  confidence: "high" | "medium" | "low";
};

export type SelectedCountry = Pick<
  Country,
  | "name"
  | "code"
  | "dialCode"
  | "flag"
  | "phonePlaceholder"
  | "postalCodePlaceholder"
>;
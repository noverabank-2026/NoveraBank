import type {
  Country,
  CountryCode,
  SupportedRegion,
} from "@/types/country";

export const SUPPORTED_COUNTRIES: readonly Country[] = [
  // --------------------------------------------------------------------------
  // North America
  // --------------------------------------------------------------------------
  {
    name: "United States",
    code: "US",
    dialCode: "+1",
    flag: "🇺🇸",
    region: "NORTH_AMERICA",
    phonePlaceholder: "(202) 555-0123",
    phoneMinLength: 10,
    phoneMaxLength: 10,
    postalCodePlaceholder: "10001",
    postalCodePattern: "^\\d{5}(?:-\\d{4})?$",
    locale: "en-US",
  },
  {
    name: "Canada",
    code: "CA",
    dialCode: "+1",
    flag: "🇨🇦",
    region: "NORTH_AMERICA",
    phonePlaceholder: "(416) 555-0123",
    phoneMinLength: 10,
    phoneMaxLength: 10,
    postalCodePlaceholder: "M5V 3L9",
    postalCodePattern:
      "^[A-Za-z]\\d[A-Za-z][ -]?\\d[A-Za-z]\\d$",
    locale: "en-CA",
  },
  {
    name: "Mexico",
    code: "MX",
    dialCode: "+52",
    flag: "🇲🇽",
    region: "NORTH_AMERICA",
    phonePlaceholder: "55 1234 5678",
    phoneMinLength: 10,
    phoneMaxLength: 10,
    postalCodePlaceholder: "01000",
    postalCodePattern: "^\\d{5}$",
    locale: "es-MX",
  },

  // --------------------------------------------------------------------------
  // Europe
  // --------------------------------------------------------------------------
  {
    name: "Austria",
    code: "AT",
    dialCode: "+43",
    flag: "🇦🇹",
    region: "EUROPE",
    phonePlaceholder: "664 1234567",
    phoneMinLength: 7,
    phoneMaxLength: 13,
    postalCodePlaceholder: "1010",
    postalCodePattern: "^\\d{4}$",
    locale: "de-AT",
  },
  {
    name: "Belgium",
    code: "BE",
    dialCode: "+32",
    flag: "🇧🇪",
    region: "EUROPE",
    phonePlaceholder: "470 12 34 56",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "1000",
    postalCodePattern: "^\\d{4}$",
    locale: "en-BE",
  },
  {
    name: "Bulgaria",
    code: "BG",
    dialCode: "+359",
    flag: "🇧🇬",
    region: "EUROPE",
    phonePlaceholder: "88 123 4567",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "1000",
    postalCodePattern: "^\\d{4}$",
    locale: "bg-BG",
  },
  {
    name: "Croatia",
    code: "HR",
    dialCode: "+385",
    flag: "🇭🇷",
    region: "EUROPE",
    phonePlaceholder: "91 234 5678",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "10000",
    postalCodePattern: "^\\d{5}$",
    locale: "hr-HR",
  },
  {
    name: "Cyprus",
    code: "CY",
    dialCode: "+357",
    flag: "🇨🇾",
    region: "EUROPE",
    phonePlaceholder: "96 123456",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "1010",
    postalCodePattern: "^\\d{4}$",
    locale: "en-CY",
  },
  {
    name: "Czech Republic",
    code: "CZ",
    dialCode: "+420",
    flag: "🇨🇿",
    region: "EUROPE",
    phonePlaceholder: "601 123 456",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "110 00",
    postalCodePattern: "^\\d{3}[ ]?\\d{2}$",
    locale: "cs-CZ",
  },
  {
    name: "Denmark",
    code: "DK",
    dialCode: "+45",
    flag: "🇩🇰",
    region: "EUROPE",
    phonePlaceholder: "20 12 34 56",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "1050",
    postalCodePattern: "^\\d{4}$",
    locale: "da-DK",
  },
  {
    name: "Estonia",
    code: "EE",
    dialCode: "+372",
    flag: "🇪🇪",
    region: "EUROPE",
    phonePlaceholder: "5123 4567",
    phoneMinLength: 7,
    phoneMaxLength: 8,
    postalCodePlaceholder: "10111",
    postalCodePattern: "^\\d{5}$",
    locale: "et-EE",
  },
  {
    name: "Finland",
    code: "FI",
    dialCode: "+358",
    flag: "🇫🇮",
    region: "EUROPE",
    phonePlaceholder: "40 123 4567",
    phoneMinLength: 7,
    phoneMaxLength: 12,
    postalCodePlaceholder: "00100",
    postalCodePattern: "^\\d{5}$",
    locale: "fi-FI",
  },
  {
    name: "France",
    code: "FR",
    dialCode: "+33",
    flag: "🇫🇷",
    region: "EUROPE",
    phonePlaceholder: "6 12 34 56 78",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "75001",
    postalCodePattern: "^\\d{5}$",
    locale: "fr-FR",
  },
  {
    name: "Germany",
    code: "DE",
    dialCode: "+49",
    flag: "🇩🇪",
    region: "EUROPE",
    phonePlaceholder: "1512 3456789",
    phoneMinLength: 7,
    phoneMaxLength: 13,
    postalCodePlaceholder: "10115",
    postalCodePattern: "^\\d{5}$",
    locale: "de-DE",
  },
  {
    name: "Greece",
    code: "GR",
    dialCode: "+30",
    flag: "🇬🇷",
    region: "EUROPE",
    phonePlaceholder: "691 234 5678",
    phoneMinLength: 10,
    phoneMaxLength: 10,
    postalCodePlaceholder: "105 58",
    postalCodePattern: "^\\d{3}[ ]?\\d{2}$",
    locale: "el-GR",
  },
  {
    name: "Hungary",
    code: "HU",
    dialCode: "+36",
    flag: "🇭🇺",
    region: "EUROPE",
    phonePlaceholder: "20 123 4567",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "1051",
    postalCodePattern: "^\\d{4}$",
    locale: "hu-HU",
  },
  {
    name: "Iceland",
    code: "IS",
    dialCode: "+354",
    flag: "🇮🇸",
    region: "EUROPE",
    phonePlaceholder: "611 1234",
    phoneMinLength: 7,
    phoneMaxLength: 7,
    postalCodePlaceholder: "101",
    postalCodePattern: "^\\d{3}$",
    locale: "is-IS",
  },
  {
    name: "Ireland",
    code: "IE",
    dialCode: "+353",
    flag: "🇮🇪",
    region: "EUROPE",
    phonePlaceholder: "85 123 4567",
    phoneMinLength: 7,
    phoneMaxLength: 9,
    postalCodePlaceholder: "D02 X285",
    postalCodePattern:
      "^[A-Za-z0-9]{3}[ ]?[A-Za-z0-9]{4}$",
    locale: "en-IE",
  },
  {
    name: "Italy",
    code: "IT",
    dialCode: "+39",
    flag: "🇮🇹",
    region: "EUROPE",
    phonePlaceholder: "312 345 6789",
    phoneMinLength: 9,
    phoneMaxLength: 11,
    postalCodePlaceholder: "00100",
    postalCodePattern: "^\\d{5}$",
    locale: "it-IT",
  },
  {
    name: "Latvia",
    code: "LV",
    dialCode: "+371",
    flag: "🇱🇻",
    region: "EUROPE",
    phonePlaceholder: "21 234 567",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "LV-1050",
    postalCodePattern: "^(?:LV-)?\\d{4}$",
    locale: "lv-LV",
  },
  {
    name: "Liechtenstein",
    code: "LI",
    dialCode: "+423",
    flag: "🇱🇮",
    region: "EUROPE",
    phonePlaceholder: "660 123 456",
    phoneMinLength: 7,
    phoneMaxLength: 9,
    postalCodePlaceholder: "9490",
    postalCodePattern: "^\\d{4}$",
    locale: "de-LI",
  },
  {
    name: "Lithuania",
    code: "LT",
    dialCode: "+370",
    flag: "🇱🇹",
    region: "EUROPE",
    phonePlaceholder: "612 34567",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "LT-01100",
    postalCodePattern: "^(?:LT-)?\\d{5}$",
    locale: "lt-LT",
  },
  {
    name: "Luxembourg",
    code: "LU",
    dialCode: "+352",
    flag: "🇱🇺",
    region: "EUROPE",
    phonePlaceholder: "621 123 456",
    phoneMinLength: 8,
    phoneMaxLength: 11,
    postalCodePlaceholder: "L-1234",
    postalCodePattern: "^(?:L-)?\\d{4}$",
    locale: "fr-LU",
  },
  {
    name: "Malta",
    code: "MT",
    dialCode: "+356",
    flag: "🇲🇹",
    region: "EUROPE",
    phonePlaceholder: "9912 3456",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "VLT 1117",
    postalCodePattern:
      "^[A-Za-z]{3}[ ]?\\d{4}$",
    locale: "en-MT",
  },
  {
    name: "Netherlands",
    code: "NL",
    dialCode: "+31",
    flag: "🇳🇱",
    region: "EUROPE",
    phonePlaceholder: "6 12345678",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "1012 AB",
    postalCodePattern:
      "^\\d{4}[ ]?[A-Za-z]{2}$",
    locale: "nl-NL",
  },
  {
    name: "Norway",
    code: "NO",
    dialCode: "+47",
    flag: "🇳🇴",
    region: "EUROPE",
    phonePlaceholder: "412 34 567",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "0150",
    postalCodePattern: "^\\d{4}$",
    locale: "nb-NO",
  },
  {
    name: "Poland",
    code: "PL",
    dialCode: "+48",
    flag: "🇵🇱",
    region: "EUROPE",
    phonePlaceholder: "512 345 678",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "00-001",
    postalCodePattern: "^\\d{2}-\\d{3}$",
    locale: "pl-PL",
  },
  {
    name: "Portugal",
    code: "PT",
    dialCode: "+351",
    flag: "🇵🇹",
    region: "EUROPE",
    phonePlaceholder: "912 345 678",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "1000-001",
    postalCodePattern: "^\\d{4}-\\d{3}$",
    locale: "pt-PT",
  },
  {
    name: "Romania",
    code: "RO",
    dialCode: "+40",
    flag: "🇷🇴",
    region: "EUROPE",
    phonePlaceholder: "712 345 678",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "010011",
    postalCodePattern: "^\\d{6}$",
    locale: "ro-RO",
  },
  {
    name: "Slovakia",
    code: "SK",
    dialCode: "+421",
    flag: "🇸🇰",
    region: "EUROPE",
    phonePlaceholder: "912 345 678",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "811 01",
    postalCodePattern: "^\\d{3}[ ]?\\d{2}$",
    locale: "sk-SK",
  },
  {
    name: "Slovenia",
    code: "SI",
    dialCode: "+386",
    flag: "🇸🇮",
    region: "EUROPE",
    phonePlaceholder: "31 234 567",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "1000",
    postalCodePattern: "^\\d{4}$",
    locale: "sl-SI",
  },
  {
    name: "Spain",
    code: "ES",
    dialCode: "+34",
    flag: "🇪🇸",
    region: "EUROPE",
    phonePlaceholder: "612 345 678",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "28001",
    postalCodePattern: "^\\d{5}$",
    locale: "es-ES",
  },
  {
    name: "Sweden",
    code: "SE",
    dialCode: "+46",
    flag: "🇸🇪",
    region: "EUROPE",
    phonePlaceholder: "70 123 45 67",
    phoneMinLength: 7,
    phoneMaxLength: 10,
    postalCodePlaceholder: "111 22",
    postalCodePattern: "^\\d{3}[ ]?\\d{2}$",
    locale: "sv-SE",
  },
  {
    name: "Switzerland",
    code: "CH",
    dialCode: "+41",
    flag: "🇨🇭",
    region: "EUROPE",
    phonePlaceholder: "79 123 45 67",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "8001",
    postalCodePattern: "^\\d{4}$",
    locale: "de-CH",
  },
  {
    name: "United Kingdom",
    code: "GB",
    dialCode: "+44",
    flag: "🇬🇧",
    region: "EUROPE",
    phonePlaceholder: "7700 900123",
    phoneMinLength: 9,
    phoneMaxLength: 10,
    postalCodePlaceholder: "SW1A 1AA",
    postalCodePattern:
      "^[A-Za-z]{1,2}\\d[A-Za-z\\d]?[ ]?\\d[A-Za-z]{2}$",
    locale: "en-GB",
  },

  {
    name: "Albania",
    code: "AL" as CountryCode,
    dialCode: "+355",
    flag: "🇦🇱",
    region: "EUROPE",
    phonePlaceholder: "67 212 3456",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "1001",
    postalCodePattern: "^\\d{4}$",
    locale: "sq-AL",
  },
  {
    name: "Bosnia and Herzegovina",
    code: "BA" as CountryCode,
    dialCode: "+387",
    flag: "🇧🇦",
    region: "EUROPE",
    phonePlaceholder: "61 123 456",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "71000",
    postalCodePattern: "^\\d{5}$",
    locale: "bs-BA",
  },
  {
    name: "Georgia",
    code: "GE" as CountryCode,
    dialCode: "+995",
    flag: "🇬🇪",
    region: "EUROPE",
    phonePlaceholder: "555 12 34 56",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "0105",
    postalCodePattern: "^\\d{4}$",
    locale: "ka-GE",
  },
  {
    name: "Kosovo",
    code: "XK" as CountryCode,
    dialCode: "+383",
    flag: "🇽🇰",
    region: "EUROPE",
    phonePlaceholder: "44 123 456",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "10000",
    postalCodePattern: "^\\d{5}$",
    locale: "sq-XK",
  },
  {
    name: "Moldova",
    code: "MD" as CountryCode,
    dialCode: "+373",
    flag: "🇲🇩",
    region: "EUROPE",
    phonePlaceholder: "68 123 456",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "MD-2001",
    postalCodePattern: "^(?:MD-)?\\d{4}$",
    locale: "ro-MD",
  },
  {
    name: "Montenegro",
    code: "ME" as CountryCode,
    dialCode: "+382",
    flag: "🇲🇪",
    region: "EUROPE",
    phonePlaceholder: "67 123 456",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "81000",
    postalCodePattern: "^\\d{5}$",
    locale: "sr-ME",
  },
  {
    name: "North Macedonia",
    code: "MK" as CountryCode,
    dialCode: "+389",
    flag: "🇲🇰",
    region: "EUROPE",
    phonePlaceholder: "70 123 456",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "1000",
    postalCodePattern: "^\\d{4}$",
    locale: "mk-MK",
  },
  {
    name: "Serbia",
    code: "RS" as CountryCode,
    dialCode: "+381",
    flag: "🇷🇸",
    region: "EUROPE",
    phonePlaceholder: "64 123 4567",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "11000",
    postalCodePattern: "^\\d{5}$",
    locale: "sr-RS",
  },
  {
    name: "Turkey",
    code: "TR" as CountryCode,
    dialCode: "+90",
    flag: "🇹🇷",
    region: "EUROPE",
    phonePlaceholder: "532 123 4567",
    phoneMinLength: 10,
    phoneMaxLength: 10,
    postalCodePlaceholder: "34000",
    postalCodePattern: "^\\d{5}$",
    locale: "tr-TR",
  },
  {
    name: "Ukraine",
    code: "UA" as CountryCode,
    dialCode: "+380",
    flag: "🇺🇦",
    region: "EUROPE",
    phonePlaceholder: "67 123 4567",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "01001",
    postalCodePattern: "^\\d{5}$",
    locale: "uk-UA",
  },

  // --------------------------------------------------------------------------
  // South America
  // --------------------------------------------------------------------------
  {
    name: "Argentina",
    code: "AR" as CountryCode,
    dialCode: "+54",
    flag: "🇦🇷",
    region: "SOUTH_AMERICA" as SupportedRegion,
    phonePlaceholder: "11 2345 6789",
    phoneMinLength: 10,
    phoneMaxLength: 10,
    postalCodePlaceholder: "C1000AAA",
    postalCodePattern: "^[A-Za-z]?\\d{4}[A-Za-z]{0,3}$",
    locale: "es-AR",
  },
  {
    name: "Bolivia",
    code: "BO" as CountryCode,
    dialCode: "+591",
    flag: "🇧🇴",
    region: "SOUTH_AMERICA" as SupportedRegion,
    phonePlaceholder: "7123 4567",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "0000",
    postalCodePattern: "^\\d{4}$",
    locale: "es-BO",
  },
  {
    name: "Brazil",
    code: "BR" as CountryCode,
    dialCode: "+55",
    flag: "🇧🇷",
    region: "SOUTH_AMERICA" as SupportedRegion,
    phonePlaceholder: "11 91234 5678",
    phoneMinLength: 10,
    phoneMaxLength: 11,
    postalCodePlaceholder: "01001-000",
    postalCodePattern: "^\\d{5}-?\\d{3}$",
    locale: "pt-BR",
  },
  {
    name: "Chile",
    code: "CL" as CountryCode,
    dialCode: "+56",
    flag: "🇨🇱",
    region: "SOUTH_AMERICA" as SupportedRegion,
    phonePlaceholder: "9 1234 5678",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "8320000",
    postalCodePattern: "^\\d{7}$",
    locale: "es-CL",
  },
  {
    name: "Colombia",
    code: "CO" as CountryCode,
    dialCode: "+57",
    flag: "🇨🇴",
    region: "SOUTH_AMERICA" as SupportedRegion,
    phonePlaceholder: "300 123 4567",
    phoneMinLength: 10,
    phoneMaxLength: 10,
    postalCodePlaceholder: "110111",
    postalCodePattern: "^\\d{6}$",
    locale: "es-CO",
  },
  {
    name: "Ecuador",
    code: "EC" as CountryCode,
    dialCode: "+593",
    flag: "🇪🇨",
    region: "SOUTH_AMERICA" as SupportedRegion,
    phonePlaceholder: "99 123 4567",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "170150",
    postalCodePattern: "^\\d{6}$",
    locale: "es-EC",
  },
  {
    name: "Paraguay",
    code: "PY" as CountryCode,
    dialCode: "+595",
    flag: "🇵🇾",
    region: "SOUTH_AMERICA" as SupportedRegion,
    phonePlaceholder: "981 123 456",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "1209",
    postalCodePattern: "^\\d{4}$",
    locale: "es-PY",
  },
  {
    name: "Peru",
    code: "PE" as CountryCode,
    dialCode: "+51",
    flag: "🇵🇪",
    region: "SOUTH_AMERICA" as SupportedRegion,
    phonePlaceholder: "912 345 678",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "15001",
    postalCodePattern: "^\\d{5}$",
    locale: "es-PE",
  },
  {
    name: "Uruguay",
    code: "UY" as CountryCode,
    dialCode: "+598",
    flag: "🇺🇾",
    region: "SOUTH_AMERICA" as SupportedRegion,
    phonePlaceholder: "94 123 456",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "11000",
    postalCodePattern: "^\\d{5}$",
    locale: "es-UY",
  },

  // --------------------------------------------------------------------------
  // Asia
  // --------------------------------------------------------------------------
  {
    name: "China",
    code: "CN",
    dialCode: "+86",
    flag: "🇨🇳",
    region: "ASIA",
    phonePlaceholder: "138 0013 8000",
    phoneMinLength: 11,
    phoneMaxLength: 11,
    postalCodePlaceholder: "100000",
    postalCodePattern: "^\\d{6}$",
    locale: "zh-CN",
  },
  {
    name: "Hong Kong",
    code: "HK",
    dialCode: "+852",
    flag: "🇭🇰",
    region: "ASIA",
    phonePlaceholder: "5123 4567",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "Not required",
    locale: "en-HK",
  },
  {
    name: "India",
    code: "IN",
    dialCode: "+91",
    flag: "🇮🇳",
    region: "ASIA",
    phonePlaceholder: "98765 43210",
    phoneMinLength: 10,
    phoneMaxLength: 10,
    postalCodePlaceholder: "110001",
    postalCodePattern: "^\\d{6}$",
    locale: "en-IN",
  },
  {
    name: "Indonesia",
    code: "ID",
    dialCode: "+62",
    flag: "🇮🇩",
    region: "ASIA",
    phonePlaceholder: "812 3456 7890",
    phoneMinLength: 8,
    phoneMaxLength: 13,
    postalCodePlaceholder: "10110",
    postalCodePattern: "^\\d{5}$",
    locale: "id-ID",
  },
  {
    name: "Israel",
    code: "IL",
    dialCode: "+972",
    flag: "🇮🇱",
    region: "ASIA",
    phonePlaceholder: "50 123 4567",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "6100001",
    postalCodePattern: "^\\d{5,7}$",
    locale: "he-IL",
  },
  {
    name: "Japan",
    code: "JP",
    dialCode: "+81",
    flag: "🇯🇵",
    region: "ASIA",
    phonePlaceholder: "90 1234 5678",
    phoneMinLength: 9,
    phoneMaxLength: 10,
    postalCodePlaceholder: "100-0001",
    postalCodePattern: "^\\d{3}-\\d{4}$",
    locale: "ja-JP",
  },
  {
    name: "Malaysia",
    code: "MY",
    dialCode: "+60",
    flag: "🇲🇾",
    region: "ASIA",
    phonePlaceholder: "12 345 6789",
    phoneMinLength: 8,
    phoneMaxLength: 10,
    postalCodePlaceholder: "50000",
    postalCodePattern: "^\\d{5}$",
    locale: "en-MY",
  },
  {
    name: "Philippines",
    code: "PH",
    dialCode: "+63",
    flag: "🇵🇭",
    region: "ASIA",
    phonePlaceholder: "917 123 4567",
    phoneMinLength: 10,
    phoneMaxLength: 10,
    postalCodePlaceholder: "1000",
    postalCodePattern: "^\\d{4}$",
    locale: "en-PH",
  },
  {
    name: "Qatar",
    code: "QA",
    dialCode: "+974",
    flag: "🇶🇦",
    region: "ASIA",
    phonePlaceholder: "3312 3456",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "Not required",
    locale: "en-QA",
  },
  {
    name: "Saudi Arabia",
    code: "SA",
    dialCode: "+966",
    flag: "🇸🇦",
    region: "ASIA",
    phonePlaceholder: "50 123 4567",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "11564",
    postalCodePattern: "^\\d{5}$",
    locale: "ar-SA",
  },
  {
    name: "Singapore",
    code: "SG",
    dialCode: "+65",
    flag: "🇸🇬",
    region: "ASIA",
    phonePlaceholder: "8123 4567",
    phoneMinLength: 8,
    phoneMaxLength: 8,
    postalCodePlaceholder: "018956",
    postalCodePattern: "^\\d{6}$",
    locale: "en-SG",
  },
  {
    name: "South Korea",
    code: "KR",
    dialCode: "+82",
    flag: "🇰🇷",
    region: "ASIA",
    phonePlaceholder: "10 1234 5678",
    phoneMinLength: 9,
    phoneMaxLength: 10,
    postalCodePlaceholder: "04524",
    postalCodePattern: "^\\d{5}$",
    locale: "ko-KR",
  },
  {
    name: "Taiwan",
    code: "TW",
    dialCode: "+886",
    flag: "🇹🇼",
    region: "ASIA",
    phonePlaceholder: "912 345 678",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "100",
    postalCodePattern: "^\\d{3,5}$",
    locale: "zh-TW",
  },
  {
    name: "Thailand",
    code: "TH",
    dialCode: "+66",
    flag: "🇹🇭",
    region: "ASIA",
    phonePlaceholder: "81 234 5678",
    phoneMinLength: 8,
    phoneMaxLength: 9,
    postalCodePlaceholder: "10100",
    postalCodePattern: "^\\d{5}$",
    locale: "th-TH",
  },
  {
    name: "United Arab Emirates",
    code: "AE",
    dialCode: "+971",
    flag: "🇦🇪",
    region: "ASIA",
    phonePlaceholder: "50 123 4567",
    phoneMinLength: 9,
    phoneMaxLength: 9,
    postalCodePlaceholder: "Not required",
    locale: "en-AE",
  },
  {
    name: "Vietnam",
    code: "VN",
    dialCode: "+84",
    flag: "🇻🇳",
    region: "ASIA",
    phonePlaceholder: "91 234 5678",
    phoneMinLength: 9,
    phoneMaxLength: 10,
    postalCodePlaceholder: "100000",
    postalCodePattern: "^\\d{5,6}$",
    locale: "vi-VN",
  },
] as const;

export const DEFAULT_COUNTRY_CODE = "US";

export function normalizeCountryCode(
  value: string | null | undefined,
): string {
  return value?.trim().toUpperCase() ?? "";
}

export function getCountryByCode(
  code: string | null | undefined,
): Country | undefined {
  const normalizedCode = normalizeCountryCode(code);

  return SUPPORTED_COUNTRIES.find(
    (country) => country.code === normalizedCode,
  );
}

export function getDefaultCountry(): Country {
  return (
    getCountryByCode(DEFAULT_COUNTRY_CODE) ??
    SUPPORTED_COUNTRIES[0]
  );
}

export function getCountriesByRegion(
  region: SupportedRegion,
): readonly Country[] {
  return SUPPORTED_COUNTRIES.filter(
    (country) => country.region === region,
  );
}

export function searchCountries(query: string): readonly Country[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return SUPPORTED_COUNTRIES;
  }

  return SUPPORTED_COUNTRIES.filter((country) => {
    return (
      country.name.toLowerCase().includes(normalizedQuery) ||
      country.code.toLowerCase().includes(normalizedQuery) ||
      country.dialCode.includes(normalizedQuery)
    );
  });
}

export function getCountryFromBrowserLocale(
  locale: string | null | undefined,
): Country | undefined {
  if (!locale) {
    return undefined;
  }

  const normalizedLocale = locale.replace("_", "-");
  const localeParts = normalizedLocale.split("-");

  const possibleCountryCode =
    localeParts.length > 1
      ? localeParts.at(-1)?.toUpperCase()
      : undefined;

  if (possibleCountryCode) {
    const country = getCountryByCode(possibleCountryCode);

    if (country) {
      return country;
    }
  }

  return SUPPORTED_COUNTRIES.find((country) => {
    return (
      country.locale.toLowerCase() ===
      normalizedLocale.toLowerCase()
    );
  });
}

export function getCountryFromBrowserLocales(
  locales: readonly string[],
): Country | undefined {
  for (const locale of locales) {
    const country = getCountryFromBrowserLocale(locale);

    if (country) {
      return country;
    }
  }

  return undefined;
}

export function normalizeNationalPhoneNumber(
  phoneNumber: string,
): string {
  return phoneNumber.replace(/\D/g, "");
}

function getDialCodeDigits(country: Country): string {
  return normalizeNationalPhoneNumber(country.dialCode);
}

function removeSelectedDialCode(
  country: Country,
  phoneNumber: string,
): string {
  const phoneDigits = normalizeNationalPhoneNumber(phoneNumber);
  const dialCodeDigits = getDialCodeDigits(country);

  if (
    dialCodeDigits &&
    phoneDigits.startsWith(dialCodeDigits) &&
    phoneDigits.length > dialCodeDigits.length
  ) {
    return phoneDigits.slice(dialCodeDigits.length);
  }

  return phoneDigits;
}

function normalizeNationalNumberForCountry(
  country: Country,
  phoneNumber: string,
): string {
  const nationalDigits = removeSelectedDialCode(
    country,
    phoneNumber,
  );

  /*
   * Most supported countries use a national trunk prefix "0"
   * that must be removed in international E.164 format.
   *
   * Italy is an important exception: a leading zero can be part
   * of the actual subscriber number and must be preserved.
   */
  if (country.code === "IT") {
    return nationalDigits;
  }

  return nationalDigits.replace(/^0+/, "");
}

export function normalizeInternationalPhoneNumber(
  country: Country,
  phoneNumber: string,
): string {
  const nationalNumber = normalizeNationalNumberForCountry(
    country,
    phoneNumber,
  );

  if (!nationalNumber) {
    return "";
  }

  const dialCodeDigits = getDialCodeDigits(country);
  const maximumNationalLength = Math.max(
    15 - dialCodeDigits.length,
    0,
  );

  return `+${dialCodeDigits}${nationalNumber.slice(
    0,
    maximumNationalLength,
  )}`;
}

export function isValidPhoneForCountry(
  country: Country,
  phoneNumber: string,
): boolean {
  const nationalNumber = normalizeNationalNumberForCountry(
    country,
    phoneNumber,
  );

  if (!/^\d+$/.test(nationalNumber)) {
    return false;
  }

  if (
    nationalNumber.length < country.phoneMinLength ||
    nationalNumber.length > country.phoneMaxLength
  ) {
    return false;
  }

  const internationalNumber =
    normalizeInternationalPhoneNumber(
      country,
      nationalNumber,
    );

  return /^\+[1-9]\d{6,14}$/.test(
    internationalNumber,
  );
}

export function isValidPostalCodeForCountry(
  country: Country,
  postalCode: string,
): boolean {
  const normalizedPostalCode = postalCode.trim();

  if (!country.postalCodePattern) {
    return normalizedPostalCode.length >= 2;
  }

  return new RegExp(
    country.postalCodePattern,
    "i",
  ).test(normalizedPostalCode);
}

export function isSupportedCountryCode(
  code: string | null | undefined,
): code is CountryCode {
  return Boolean(getCountryByCode(code));
}
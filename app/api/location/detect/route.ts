import { NextResponse, type NextRequest } from "next/server";

import { SUPPORTED_COUNTRIES } from "@/lib/auth/countries";
import type { CountryCode } from "@/types/country";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type DetectionSource =
  | "cloudflare"
  | "vercel"
  | "cloudfront"
  | "reverse-proxy"
  | "development"
  | "unavailable";

type CountryDetectionResponse = {
  success: true;
  detected: boolean;
  countryCode: CountryCode | null;
  source: DetectionSource;
};

const COUNTRY_HEADERS = [
  {
    name: "cf-ipcountry",
    source: "cloudflare",
  },
  {
    name: "x-vercel-ip-country",
    source: "vercel",
  },
  {
    name: "cloudfront-viewer-country",
    source: "cloudfront",
  },
  {
    name: "x-country-code",
    source: "reverse-proxy",
  },
] as const;

const SUPPORTED_COUNTRY_CODES = new Set<string>(
  SUPPORTED_COUNTRIES.map((country) => country.code),
);

function normalizeCountryCode(
  value: string | null,
): CountryCode | null {
  if (!value) {
    return null;
  }

  const normalizedValue = value.trim().toUpperCase();

  if (!/^[A-Z]{2}$/.test(normalizedValue)) {
    return null;
  }

  if (!SUPPORTED_COUNTRY_CODES.has(normalizedValue)) {
    return null;
  }

  return normalizedValue as CountryCode;
}

function detectCountryFromHeaders(
  request: NextRequest,
): {
  countryCode: CountryCode | null;
  source: DetectionSource;
} {
  for (const header of COUNTRY_HEADERS) {
    const countryCode = normalizeCountryCode(
      request.headers.get(header.name),
    );

    if (countryCode) {
      return {
        countryCode,
        source: header.source,
      };
    }
  }

  return {
    countryCode: null,
    source: "unavailable",
  };
}

function getDevelopmentCountry(): CountryCode | null {
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return normalizeCountryCode(
    process.env.DEVELOPMENT_COUNTRY_CODE ?? null,
  );
}

function createResponse(
  body: CountryDetectionResponse,
): NextResponse<CountryDetectionResponse> {
  return NextResponse.json(body, {
    status: 200,
    headers: {
      "Cache-Control":
        "private, no-store, no-cache, must-revalidate, max-age=0",
      Pragma: "no-cache",
      Expires: "0",
      Vary:
        "CF-IPCountry, X-Vercel-IP-Country, CloudFront-Viewer-Country, X-Country-Code",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function GET(
  request: NextRequest,
): NextResponse<CountryDetectionResponse> {
  const detectedCountry = detectCountryFromHeaders(request);

  if (detectedCountry.countryCode) {
    return createResponse({
      success: true,
      detected: true,
      countryCode: detectedCountry.countryCode,
      source: detectedCountry.source,
    });
  }

  const developmentCountry = getDevelopmentCountry();

  if (developmentCountry) {
    return createResponse({
      success: true,
      detected: true,
      countryCode: developmentCountry,
      source: "development",
    });
  }

  return createResponse({
    success: true,
    detected: false,
    countryCode: null,
    source: "unavailable",
  });
}
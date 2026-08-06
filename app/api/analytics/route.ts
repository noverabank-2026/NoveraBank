// app/api/analytics/route.ts

import { NextResponse } from "next/server";

import { getAnalytics } from "@/lib/analytics/service";
import {
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const RESPONSE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();

    const analytics = await getAnalytics(
      user.id,
    );

    return NextResponse.json(
      {
        success: true,
        data: analytics,
      },
      {
        status: 200,
        headers: RESPONSE_HEADERS,
      },
    );
  } catch (error) {
    console.error(
      "[ANALYTICS_API_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
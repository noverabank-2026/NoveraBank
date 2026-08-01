import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  line1: z.string().min(3).max(255),
  line2: z.string().max(255).optional(),
  city: z.string().min(2).max(120),
  stateRegion: z.string().max(120).optional(),
  postalCode: z.string().min(3).max(32),
  countryCode: z.string().length(2),
  label: z.string().max(80).optional(),
});

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const parsed = schema.safeParse(await request.json());

    if (!parsed.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_ADDRESS", message: "The delivery address is invalid." }, 422);
    }

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        label: parsed.data.label ?? "Card delivery",
        line1: parsed.data.line1,
        line2: parsed.data.line2 ?? null,
        city: parsed.data.city,
        stateRegion: parsed.data.stateRegion ?? null,
        postalCode: parsed.data.postalCode,
        countryCode: parsed.data.countryCode.toUpperCase(),
      },
    });

    return createKycJsonResponse({ success: true, address }, 201);
  } catch (error) {
    return handleKycRouteError(error);
  }
}

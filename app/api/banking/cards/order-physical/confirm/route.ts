import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { createHmac, timingSafeEqual } from "node:crypto";

type QuotePayload = {
  userId: string;
  values: Record<string, unknown>;
  cardFee: string;
  shippingFee: string;
  taxAmount: string;
  totalAmount: string;
  currency: string;
  estimatedDelivery: string;
  expiresAt: string;
};

function getSecret(): string {
  return process.env.CARD_ORDER_QUOTE_SECRET?.trim()
    || process.env.AUTH_SECRET?.trim()
    || process.env.NEXTAUTH_SECRET?.trim()
    || "development-card-order-secret-change-me";
}

export function signQuote(payload: QuotePayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyQuote(token: string): QuotePayload | null {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expected = createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (
    actualBuffer.length !== expectedBuffer.length
    || !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }

  const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as QuotePayload;
  if (new Date(payload.expiresAt).getTime() <= Date.now()) return null;
  return payload;
}

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createPhysicalCardOrder } from "@/lib/cards/card-order-service";

const schema = z.object({
  quoteToken: z.string().min(20),
  idempotencyKey: z.string().uuid(),
});

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const parsed = schema.safeParse(await request.json());

    if (!parsed.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_CONFIRMATION", message: "Invalid card order confirmation." }, 422);
    }

    const quote = verifyQuote(parsed.data.quoteToken);
    if (!quote || quote.userId !== user.id) {
      return createKycJsonResponse({ success: false, code: "QUOTE_INVALID_OR_EXPIRED", message: "The card order quote is invalid or expired." }, 409);
    }

    const values = quote.values as {
      accountId: string;
      cardholderName: string;
      addressLine1: string;
      addressLine2: string;
      city: string;
      stateOrRegion: string;
      postalCode: string;
      countryCode: string;
      phone: string;
      productId: string;
    };

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        label: "Card delivery",
        line1: values.addressLine1,
        line2: values.addressLine2 || null,
        city: values.city,
        stateRegion: values.stateOrRegion || null,
        postalCode: values.postalCode,
        countryCode: values.countryCode.toUpperCase(),
      },
    });

    const order = await createPhysicalCardOrder(user.id, {
      accountId: values.accountId,
      deliveryAddressId: address.id,
      cardholderName: values.cardholderName,
      network: values.productId.includes("mastercard") ? "MASTERCARD" : "VISA",
    });

    return createKycJsonResponse({
      success: true,
      order: {
        id: order.id,
        publicId: order.id,
        reference: order.providerReference ?? order.id,
        status: order.status,
        createdAt: order.createdAt.toISOString(),
      },
    }, 201);
  } catch (error) {
    return handleKycRouteError(error);
  }
}

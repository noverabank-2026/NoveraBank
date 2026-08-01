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
import { formatCardMoney } from "@/lib/cards/formatters";

const schema = z.object({
  productId: z.string().min(1),
  accountId: z.string().min(1),
  cardholderName: z.string().min(2),
  addressLine1: z.string().min(3),
  addressLine2: z.string(),
  city: z.string().min(2),
  stateOrRegion: z.string(),
  postalCode: z.string().min(3),
  countryCode: z.string().length(2),
  phone: z.string().min(7),
  shippingMethodId: z.string().min(1),
  termsAccepted: z.literal(true),
});

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const parsed = schema.safeParse(await request.json());

    if (!parsed.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_CARD_ORDER", message: "The card order contains invalid information." }, 422);
    }

    const shippingFee = parsed.data.shippingMethodId === "express" ? 14.99 : 4.99;
    const cardFee = 0;
    const taxAmount = 0;
    const totalAmount = cardFee + shippingFee + taxAmount;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    const payload = {
      userId: user.id,
      values: parsed.data,
      cardFee: String(cardFee),
      shippingFee: String(shippingFee),
      taxAmount: String(taxAmount),
      totalAmount: String(totalAmount),
      currency: "EUR",
      estimatedDelivery: parsed.data.shippingMethodId === "express" ? "2–4 business days" : "5–10 business days",
      expiresAt,
    };

    return createKycJsonResponse({
      success: true,
      quote: {
        quoteId: crypto.randomUUID(),
        productId: parsed.data.productId,
        shippingMethodId: parsed.data.shippingMethodId,
        cardFee: formatCardMoney(cardFee, "EUR"),
        shippingFee: formatCardMoney(shippingFee, "EUR"),
        taxAmount: formatCardMoney(taxAmount, "EUR"),
        totalAmount: String(totalAmount),
        currency: "EUR",
        formattedTotalAmount: formatCardMoney(totalAmount, "EUR"),
        estimatedDelivery: payload.estimatedDelivery,
        expiresAt,
        token: signQuote(payload),
      },
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}

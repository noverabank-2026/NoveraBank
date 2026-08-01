import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type ShippingMethod = Readonly<{
  id: "free" | "standard" | "express";
  name: string;
  description: string;
  fee: string;
  currency: "EUR";
  formattedFee: string;
  estimatedDelivery: string;
  minBusinessDays: number;
  maxBusinessDays: number;
  tracked: boolean;
  available: boolean;
}>;

const SHIPPING_METHODS: readonly ShippingMethod[] = [
  {
    id: "free",
    name: "Free Delivery",
    description:
      "Free tracked delivery for your Novera physical card.",
    fee: "0",
    currency: "EUR",
    formattedFee: "€0.00",
    estimatedDelivery:
      "15–30 business days",
    minBusinessDays: 15,
    maxBusinessDays: 30,
    tracked: true,
    available: true,
  },
  {
    id: "standard",
    name: "Standard Delivery",
    description:
      "Secure tracked delivery with standard processing.",
    fee: "4.99",
    currency: "EUR",
    formattedFee: "€4.99",
    estimatedDelivery:
      "5–10 business days",
    minBusinessDays: 5,
    maxBusinessDays: 10,
    tracked: true,
    available: true,
  },
  {
    id: "express",
    name: "Express Delivery",
    description:
      "Priority tracked delivery with faster processing.",
    fee: "14.99",
    currency: "EUR",
    formattedFee: "€14.99",
    estimatedDelivery:
      "2–4 business days",
    minBusinessDays: 2,
    maxBusinessDays: 4,
    tracked: true,
    available: true,
  },
];

export async function GET(): Promise<Response> {
  try {
    await requireKycUser();

    return createKycJsonResponse({
      success: true,
      shippingMethods:
        SHIPPING_METHODS,
    });
  } catch (error) {
    console.error(
      "[CARD_SHIPPING_METHODS_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(
      error,
    );
  }
}
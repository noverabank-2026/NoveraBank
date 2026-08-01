import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(): Promise<Response> {
  try {
    await requireKycUser();

    return createKycJsonResponse({
      success: true,
      shippingMethods: [
        {
          id: "standard",
          name: "Standard Delivery",
          description: "Secure tracked delivery.",
          formattedFee: "€4.99",
          estimatedDelivery: "5–10 business days",
          available: true,
        },
        {
          id: "express",
          name: "Express Delivery",
          description: "Priority tracked delivery.",
          formattedFee: "€14.99",
          estimatedDelivery: "2–4 business days",
          available: true,
        },
      ],
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}

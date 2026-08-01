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
      products: [
        {
          id: "novera-visa-debit",
          name: "Novera Visa Debit",
          description: "A premium physical debit card linked to your Novera account.",
          fee: "0",
          formattedFee: "€0.00",
          network: "VISA",
          tier: "Debit",
          features: ["Worldwide payments", "Contactless", "Instant controls"],
          available: true,
        },
        {
          id: "novera-mastercard-debit",
          name: "Novera Mastercard Debit",
          description: "A secure physical debit card for everyday payments.",
          fee: "0",
          formattedFee: "€0.00",
          network: "MASTERCARD",
          tier: "Debit",
          features: ["Worldwide payments", "Contactless", "Instant controls"],
          available: true,
        },
      ],
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}

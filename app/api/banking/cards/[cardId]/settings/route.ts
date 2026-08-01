import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { updateCardSettings } from "@/lib/cards/card-settings-service";
import { cardIdSchema } from "@/lib/cards/validation";
import { z } from "zod";

const inputSchema = z.object({
  onlinePaymentsEnabled: z.boolean(),
  contactlessEnabled: z.boolean(),
  atmWithdrawalsEnabled: z.boolean(),
  internationalPaymentsEnabled: z.boolean(),
  physicalPaymentsEnabled: z.boolean().optional(),
  magneticStripeEnabled: z.boolean().optional(),
});

type Context = { params: Promise<{ cardId: string }> };

export async function PATCH(request: Request, context: Context): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { cardId } = await context.params;
    const id = cardIdSchema.safeParse(cardId);
    const body = inputSchema.safeParse(await request.json());

    if (!id.success || !body.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_REQUEST", message: "Invalid card settings." }, 422);
    }

    const settings = await updateCardSettings({
      userId: user.id,
      cardId: id.data,
      settings: {
        onlinePaymentsEnabled: body.data.onlinePaymentsEnabled,
        contactlessEnabled: body.data.contactlessEnabled,
        cashWithdrawalsEnabled: body.data.atmWithdrawalsEnabled,
        internationalEnabled: body.data.internationalPaymentsEnabled,
      },
    });

    return createKycJsonResponse({
      success: true,
      settings: {
        onlinePaymentsEnabled: settings.onlinePaymentsEnabled,
        physicalPaymentsEnabled: body.data.physicalPaymentsEnabled ?? true,
        contactlessEnabled: settings.contactlessEnabled,
        atmWithdrawalsEnabled: settings.cashWithdrawalsEnabled,
        internationalPaymentsEnabled: settings.internationalEnabled,
        magneticStripeEnabled: body.data.magneticStripeEnabled ?? false,
      },
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}

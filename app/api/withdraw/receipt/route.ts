import { z } from "zod";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  buildWithdrawalReceipt,
} from "@/lib/withdraw/receipt";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const receiptQuerySchema = z
  .object({
    reference: z.string().trim().min(1).optional(),
    withdrawalId: z.string().trim().min(1).optional(),
  })
  .refine(
    (value) =>
      Boolean(value.reference || value.withdrawalId),
    {
      message:
        "A withdrawal reference or identifier is required.",
    },
  );

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);

    const parsed = receiptQuerySchema.safeParse({
      reference:
        url.searchParams.get("reference") ?? undefined,
      withdrawalId:
        url.searchParams.get("withdrawalId") ?? undefined,
    });

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "The receipt request is invalid.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const withdrawal = await prisma.withdrawal.findFirst({
      where: {
        userId: user.id,
        ...(parsed.data.reference
          ? {
              reference: parsed.data.reference,
            }
          : {
              OR: [
                {
                  id: parsed.data.withdrawalId,
                },
                {
                  publicId:
                    parsed.data.withdrawalId,
                },
              ],
            }),
      },
      select: {
        reference: true,
        status: true,
        amount: true,
        fee: true,
        currency: true,
        createdAt: true,
        completedAt: true,
        method: {
          select: {
            name: true,
          },
        },
        account: {
          select: {
            displayName: true,
            iban: true,
          },
        },
      },
    });

    if (!withdrawal) {
      return createKycJsonResponse(
        {
          success: false,
          code: "WITHDRAWAL_NOT_FOUND",
          message:
            "The requested withdrawal receipt was not found.",
        },
        404,
      );
    }

    const receipt = buildWithdrawalReceipt(
      withdrawal,
    );

    return createKycJsonResponse({
      success: true,
      receipt,
    });
  } catch (error) {
    console.error("[WITHDRAW_RECEIPT_GET_ERROR]", error);
    return handleKycRouteError(error);
  }
}

import {
  SupportMessageSenderType,
  SupportTicketPriority,
} from "@prisma/client";
import { z } from "zod";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const supportSchema = z
  .object({
    subject: z
      .string()
      .trim()
      .min(3)
      .max(255),
    message: z
      .string()
      .trim()
      .min(10)
      .max(5_000),
    loanId: z
      .string()
      .trim()
      .optional()
      .nullable(),
  })
  .strict();

function createReference(): string {
  return `NVR-SUP-${Date.now().toString(36).toUpperCase()}`;
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();

    const body = await request
      .json()
      .catch(() => null);

    if (body === null) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_JSON",
          message:
            "The request body is not valid JSON.",
        },
        400,
      );
    }

    const parsed =
      supportSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the support request.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const ticket =
      await prisma.$transaction(
        async (transaction) => {
          const created =
            await transaction.supportTicket.create({
              data: {
                customerId: user.id,
                reference:
                  createReference(),
                category: "LOAN",
                subject:
                  parsed.data.subject,
                priority:
                  SupportTicketPriority.NORMAL,
                lastMessageAt:
                  new Date(),
              },
            });

          await transaction.supportMessage.create({
            data: {
              ticketId: created.id,
              senderId: user.id,
              senderType:
                SupportMessageSenderType.CUSTOMER,
              body:
                parsed.data.message,
              attachments:
                parsed.data.loanId
                  ? {
                      loanId:
                        parsed.data.loanId,
                    }
                  : undefined,
            },
          });

          return created;
        },
      );

    return createKycJsonResponse(
      {
        success: true,
        message:
          "Your loan support request was created successfully.",
        ticket: {
          id: ticket.id,
          publicId:
            ticket.publicId,
          reference:
            ticket.reference,
          status: ticket.status,
          priority:
            ticket.priority,
          createdAt:
            ticket.createdAt.toISOString(),
        },
      },
      201,
    );
  } catch (error: unknown) {
    console.error(
      "[LOAN_SUPPORT_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

import "server-only";

import {
  EmailCategory,
  EmailDeliveryStatus,
  Prisma,
} from "@prisma/client";
import { Resend } from "resend";

import { prisma } from "@/lib/prisma";

type DatabaseClient =
  | Prisma.TransactionClient
  | typeof prisma;

export type CardEmailResult = {
  success: true;
  physicalCardRequestId: string;
  recipient: string;
  provider: "RESEND";
  providerMessageId: string;
  emailTrackingId: string;
  sentAt: string;
};

export class CardEmailError extends Error {
  constructor(
    public readonly code:
      | "CARD_REQUEST_NOT_FOUND"
      | "INVALID_RECIPIENT_EMAIL"
      | "MAIL_CONFIGURATION_MISSING"
      | "MAIL_PROVIDER_ERROR"
      | "CARD_EMAIL_SEND_FAILED",
    message: string,
    public readonly statusCode: 400 | 404 | 500,
  ) {
    super(message);
    this.name = "CardEmailError";
  }
}

function normalizeText(
  value: string | null | undefined,
): string {
  return value?.replace(/\s+/g, " ").trim() ?? "";
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function escapeHtml(
  value: string | null | undefined,
): string {
  return normalizeText(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getApplicationUrl(): string {
  const value =
    normalizeText(process.env.NEXT_PUBLIC_APP_URL) ||
    normalizeText(process.env.APP_URL) ||
    "https://my-novera.com";

  try {
    return new URL(value)
      .toString()
      .replace(/\/$/, "");
  } catch {
    throw new CardEmailError(
      "MAIL_CONFIGURATION_MISSING",
      "The public application URL is invalid.",
      500,
    );
  }
}

function getEmailConfiguration(): {
  apiKey: string;
  from: string;
  replyTo: string | null;
} {
  const apiKey =
    normalizeText(process.env.RESEND_API_KEY);

  const from =
    normalizeText(process.env.MAIL_FROM_CARDS) ||
    normalizeText(process.env.MAIL_FROM_SUPPORT) ||
    normalizeText(process.env.MAIL_FROM);

  const replyTo =
    normalizeText(process.env.MAIL_REPLY_TO_SUPPORT) ||
    null;

  if (!apiKey || !from) {
    throw new CardEmailError(
      "MAIL_CONFIGURATION_MISSING",
      "The card email configuration is incomplete.",
      500,
    );
  }

  return {
    apiKey,
    from,
    replyTo,
  };
}

async function getCardRequest(
  physicalCardRequestId: string,
  database: DatabaseClient,
) {
  const request =
    await database.physicalCardRequest.findUnique({
      where: {
        id: physicalCardRequestId,
      },
      select: {
        id: true,
        status: true,
        deliveryStatus: true,
        trackingNumber: true,
        trackingUrl: true,
        carrier: true,
        estimatedDeliveryAt: true,
        rejectionReason: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

  if (!request) {
    throw new CardEmailError(
      "CARD_REQUEST_NOT_FOUND",
      "The physical card request was not found.",
      404,
    );
  }

  const recipient =
    normalizeEmail(request.user.email);

  if (!isValidEmail(recipient)) {
    throw new CardEmailError(
      "INVALID_RECIPIENT_EMAIL",
      "The customer email address is invalid.",
      400,
    );
  }

  return {
    request,
    recipient,
    customerName:
      `${request.user.firstName} ${request.user.lastName}`.trim(),
  };
}

async function upsertQueuedTracking({
  database,
  physicalCardRequestId,
  userId,
  recipient,
  category,
  subject,
  metadata,
}: {
  database: DatabaseClient;
  physicalCardRequestId: string;
  userId: string;
  recipient: string;
  category: EmailCategory;
  subject: string;
  metadata: Prisma.InputJsonObject;
}) {
  const existing =
    await database.emailTracking.findFirst({
      where: {
        physicalCardRequestId,
        recipient,
        category,
        status: EmailDeliveryStatus.QUEUED,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

  if (existing) {
    return database.emailTracking.update({
      where: {
        id: existing.id,
      },
      data: {
        subject,
        metadata,
        failed: false,
        failureReason: null,
        failedAt: null,
      },
    });
  }

  return database.emailTracking.create({
    data: {
      userId,
      physicalCardRequestId,
      category,
      recipient,
      subject,
      status: EmailDeliveryStatus.QUEUED,
      metadata,
    },
  });
}

function buildHtml({
  customerName,
  badge,
  title,
  message,
  detailRows,
  buttonLabel,
  buttonUrl,
}: {
  customerName: string;
  badge: string;
  title: string;
  message: string;
  detailRows?: Array<{
    label: string;
    value: string;
  }>;
  buttonLabel: string;
  buttonUrl: string;
}): string {
  const rows = detailRows
    ?.filter((row) => normalizeText(row.value))
    .map(
      (row) => `
        <tr>
          <td style="padding:8px 0;color:#64748b;font-size:13px;">
            ${escapeHtml(row.label)}
          </td>
          <td style="padding:8px 0;text-align:right;color:#0f172a;font-size:13px;font-weight:600;">
            ${escapeHtml(row.value)}
          </td>
        </tr>`,
    )
    .join("") ?? "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;background:#f1f5f9;font-family:Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f5f9;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e8f0;">
            <tr>
              <td style="padding:26px 30px;background:#111827;">
                <div style="font-size:22px;font-weight:800;color:#ffffff;">Novera Bank</div>
                <div style="margin-top:6px;font-size:12px;color:#cbd5e1;">Secure digital banking</div>
              </td>
            </tr>
            <tr>
              <td style="padding:30px;">
                <div style="display:inline-block;padding:7px 11px;border-radius:999px;background:#ede9fe;color:#6d28d9;font-size:11px;font-weight:700;text-transform:uppercase;">
                  ${escapeHtml(badge)}
                </div>

                <h1 style="margin:20px 0 10px;font-size:26px;line-height:1.25;color:#0f172a;">
                  ${escapeHtml(title)}
                </h1>

                <p style="margin:0 0 16px;font-size:15px;line-height:24px;color:#475569;">
                  Hello ${escapeHtml(customerName || "Customer")},
                </p>

                <p style="margin:0;font-size:15px;line-height:24px;color:#475569;">
                  ${escapeHtml(message)}
                </p>

                ${
                  rows
                    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;">${rows}</table>`
                    : ""
                }

                <a href="${escapeHtml(buttonUrl)}" style="display:inline-block;margin-top:24px;padding:13px 20px;border-radius:14px;background:#6d28d9;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;">
                  ${escapeHtml(buttonLabel)}
                </a>

                <p style="margin:24px 0 0;font-size:12px;line-height:20px;color:#94a3b8;">
                  This is an automated security message from Novera Bank. Never share your password, PIN or verification codes by email.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function sendTrackedEmail({
  physicalCardRequestId,
  category,
  subject,
  text,
  html,
  metadata,
  database = prisma,
}: {
  physicalCardRequestId: string;
  category: EmailCategory;
  subject: string;
  text: string;
  html: string;
  metadata: Prisma.InputJsonObject;
  database?: DatabaseClient;
}): Promise<CardEmailResult> {
  const {
    request,
    recipient,
  } = await getCardRequest(
    physicalCardRequestId,
    database,
  );

  const tracking =
    await upsertQueuedTracking({
      database,
      physicalCardRequestId,
      userId: request.user.id,
      recipient,
      category,
      subject,
      metadata,
    });

  const {
    apiKey,
    from,
    replyTo,
  } = getEmailConfiguration();

  const resend = new Resend(apiKey);

  try {
    const response =
      await resend.emails.send({
        from,
        to: recipient,
        ...(replyTo
          ? { replyTo }
          : {}),
        subject,
        text,
        html,
        headers: {
          "X-Entity-Ref-ID":
            `physical-card-${physicalCardRequestId}-${tracking.id}`,
        },
        tags: [
          {
            name: "category",
            value: "physical-card",
          },
          {
            name: "event",
            value: category
              .toLowerCase()
              .replaceAll("_", "-"),
          },
        ],
      });

    if (response.error || !response.data?.id) {
      throw new CardEmailError(
        "MAIL_PROVIDER_ERROR",
        response.error?.message ??
          "The email provider rejected the message.",
        500,
      );
    }

    const sentAt = new Date();

    await database.emailTracking.update({
      where: {
        id: tracking.id,
      },
      data: {
        provider: "RESEND",
        providerMessageId:
          response.data.id,
        status: EmailDeliveryStatus.SENT,
        sentAt,
        failed: false,
        failedAt: null,
        failureReason: null,
      },
    });

    return {
      success: true,
      physicalCardRequestId,
      recipient,
      provider: "RESEND",
      providerMessageId:
        response.data.id,
      emailTrackingId: tracking.id,
      sentAt: sentAt.toISOString(),
    };
  } catch (error) {
    const failureReason =
      error instanceof Error
        ? error.message
        : "Unknown email delivery error.";

    await database.emailTracking.update({
      where: {
        id: tracking.id,
      },
      data: {
        status: EmailDeliveryStatus.FAILED,
        failed: true,
        failedAt: new Date(),
        failureReason,
        retryCount: {
          increment: 1,
        },
      },
    });

    if (error instanceof CardEmailError) {
      throw error;
    }

    console.error(
      "[NOVERA_CARD_EMAIL_SEND_ERROR]",
      {
        physicalCardRequestId,
        category,
        error,
      },
    );

    throw new CardEmailError(
      "CARD_EMAIL_SEND_FAILED",
      "The physical card email could not be sent.",
      500,
    );
  }
}

export type SendCardShippedEmailInput = {
  physicalCardRequestId: string;
  database?: DatabaseClient;
};

export async function sendCardShippedEmail({
  physicalCardRequestId,
  database = prisma,
}: SendCardShippedEmailInput): Promise<CardEmailResult> {
  const {
    request,
    customerName,
  } = await getCardRequest(
    physicalCardRequestId,
    database,
  );

  const trackingNumber =
    normalizeText(
      request.trackingNumber,
    );
  const carrier =
    normalizeText(request.carrier);

  if (!trackingNumber || !carrier) {
    throw new CardEmailError(
      "CARD_EMAIL_SEND_FAILED",
      "Carrier and tracking number are required before sending the shipped email.",
      500,
    );
  }

  const appUrl = getApplicationUrl();
  const trackingUrl =
    normalizeText(request.trackingUrl);
  const subject =
    "Your Novera physical card has been shipped";
  const message =
    "Your physical card has been shipped and is on its way to your delivery address.";

  const detailRows = [
    {
      label: "Carrier",
      value: carrier,
    },
    {
      label: "Tracking number",
      value: trackingNumber,
    },
    ...(request.estimatedDeliveryAt
      ? [
          {
            label:
              "Estimated delivery",
            value:
              new Intl.DateTimeFormat(
                "en",
                {
                  dateStyle: "long",
                },
              ).format(
                request.estimatedDeliveryAt,
              ),
          },
        ]
      : []),
  ];

  return sendTrackedEmail({
    physicalCardRequestId,
    category: EmailCategory.SHIPPED,
    subject,
    text: [
      `Hello ${customerName || "Customer"},`,
      "",
      message,
      "",
      ...detailRows.map(
        (row) => `${row.label}: ${row.value}`,
      ),
      "",
      trackingUrl
        ? `Track shipment: ${trackingUrl}`
        : `View your card request: ${appUrl}/cards`,
    ].join("\\n"),
    html: buildHtml({
      customerName,
      badge: "Shipped",
      title:
        "Your physical card is on the way",
      message,
      detailRows,
      buttonLabel: trackingUrl
        ? "Track shipment"
        : "View card request",
      buttonUrl:
        trackingUrl ||
        `${appUrl}/cards`,
    }),
    metadata: {
      physicalCardRequestId,
      event: "SHIPPED",
      carrier,
      trackingNumber,
      trackingUrl:
        trackingUrl || null,
    },
    database,
  });
}

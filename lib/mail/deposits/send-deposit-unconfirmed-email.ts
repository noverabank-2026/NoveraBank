import {
  EmailCategory,
  EmailDeliveryStatus,
} from "@prisma/client";
import { Resend } from "resend";

import { prisma } from "@/lib/prisma";

type DepositEmailData = {
  depositId: string;
  recipient: string;
  customerName: string;
  amount: number;
  currency: string;
  reference: string;
  accountName: string;
  accountNumber: string;
};

export type DepositEmailResult = {
  sent: boolean;
  messageId: string | null;
  recipient: string;
  subject: string;
};

const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL ??
  "https://my-novera.com"
).replace(/\/+$/, "");

const FROM_ADDRESS =
  process.env.DEPOSITS_EMAIL_FROM ??
  process.env.EMAIL_FROM ??
  "Novera Bank <deposits@my-novera.com>";

const REPLY_TO =
  process.env.DEPOSITS_REPLY_TO ??
  process.env.SUPPORT_EMAIL ??
  "support@my-novera.com";

function getResendClient(): Resend {
  const apiKey =
    process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY is not configured.",
    );
  }

  return new Resend(apiKey);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function maskAccountNumber(
  value: string,
): string {
  const normalized = value.trim();

  if (normalized.length <= 4) {
    return normalized;
  }

  return `•••• ${normalized.slice(-4)}`;
}

async function getDepositEmailData(
  depositId: string,
): Promise<DepositEmailData> {
  const normalizedId =
    depositId.trim();

  if (
    normalizedId.length < 5 ||
    normalizedId.length > 191
  ) {
    throw new Error(
      "The deposit identifier is invalid.",
    );
  }

  const deposit =
    await prisma.deposit.findFirst({
      where: {
        OR: [
          { id: normalizedId },
          { publicId: normalizedId },
          { reference: normalizedId },
        ],
      },
      select: {
        id: true,
        reference: true,
        amount: true,
        currency: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        account: {
          select: {
            displayName: true,
            accountNumber: true,
          },
        },
      },
    });

  if (!deposit) {
    throw new Error(
      "The deposit was not found.",
    );
  }

  const recipient =
    deposit.user.email.trim();

  if (!recipient) {
    throw new Error(
      "The customer email address is missing.",
    );
  }

  const customerName =
    `${deposit.user.firstName} ${deposit.user.lastName}`.trim();

  return {
    depositId: deposit.id,
    recipient,
    customerName:
      customerName || "Customer",
    amount: Number(deposit.amount),
    currency: deposit.currency,
    reference: deposit.reference,
    accountName:
      deposit.account.displayName ??
      "Novera Main Account",
    accountNumber:
      deposit.account.accountNumber,
  };
}

async function createEmailTracking({
  userId,
  recipient,
  subject,
}: {
  userId: string;
  recipient: string;
  subject: string;
}): Promise<string> {
  const record =
    await prisma.emailTracking.create({
      data: {
        userId,
        category: EmailCategory.DEPOSIT,
        recipient,
        subject,
        provider: "resend",
        status:
          EmailDeliveryStatus.QUEUED,
      },
      select: {
        id: true,
      },
    });

  return record.id;
}

async function getDepositUserId(
  depositId: string,
): Promise<string> {
  const deposit =
    await prisma.deposit.findUnique({
      where: {
        id: depositId,
      },
      select: {
        userId: true,
      },
    });

  if (!deposit) {
    throw new Error(
      "The deposit customer was not found.",
    );
  }

  return deposit.userId;
}

async function markEmailSent({
  trackingId,
  messageId,
}: {
  trackingId: string;
  messageId: string | null;
}): Promise<void> {
  await prisma.emailTracking.update({
    where: {
      id: trackingId,
    },
    data: {
      providerMessageId:
        messageId ?? undefined,
      status: EmailDeliveryStatus.SENT,
      sentAt: new Date(),
      failed: false,
      failureReason: null,
    },
  });
}

async function markEmailFailed({
  trackingId,
  error,
}: {
  trackingId: string;
  error: unknown;
}): Promise<void> {
  const message =
    error instanceof Error
      ? error.message
      : "The deposit email could not be sent.";

  await prisma.emailTracking
    .update({
      where: {
        id: trackingId,
      },
      data: {
        status:
          EmailDeliveryStatus.FAILED,
        failed: true,
        failedAt: new Date(),
        failureReason:
          message.slice(0, 2_000),
        retryCount: {
          increment: 1,
        },
      },
    })
    .catch((trackingError) => {
      console.error(
        "[DEPOSIT_EMAIL_TRACKING_UPDATE_ERROR]",
        trackingError,
      );
    });
}

function buildEmailShell({
  previewText,
  title,
  intro,
  statusLabel,
  statusTone,
  details,
  message,
  buttonLabel,
}: {
  previewText: string;
  title: string;
  intro: string;
  statusLabel: string;
  statusTone:
    | "success"
    | "warning"
    | "danger";
  details: Array<{
    label: string;
    value: string;
  }>;
  message: string;
  buttonLabel: string;
}): string {
  const tone = {
    success: {
      background: "#ecfdf5",
      color: "#047857",
      border: "#a7f3d0",
    },
    warning: {
      background: "#fffbeb",
      color: "#b45309",
      border: "#fde68a",
    },
    danger: {
      background: "#fef2f2",
      color: "#b91c1c",
      border: "#fecaca",
    },
  }[statusTone];

  const detailRows = details
    .map(
      ({ label, value }) => `
        <tr>
          <td style="padding:10px 0;color:#64748b;font-size:14px;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:10px 0;color:#0f172a;font-size:14px;font-weight:700;text-align:right;vertical-align:top;">
            ${escapeHtml(value)}
          </td>
        </tr>
      `,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;background:#f4f7fb;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
      ${escapeHtml(previewText)}
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f7fb;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;box-shadow:0 14px 40px rgba(15,23,42,.08);">
            <tr>
              <td style="padding:26px 30px;background:linear-gradient(135deg,#071126,#312e81);">
                <div style="color:#ffffff;font-size:23px;font-weight:800;letter-spacing:.02em;">NOVERA</div>
                <div style="margin-top:4px;color:#cbd5e1;font-size:11px;font-weight:700;letter-spacing:.18em;">DIGITAL BANK</div>
              </td>
            </tr>

            <tr>
              <td style="padding:32px 30px;">
                <div style="display:inline-block;padding:8px 12px;border:1px solid ${tone.border};border-radius:999px;background:${tone.background};color:${tone.color};font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;">
                  ${escapeHtml(statusLabel)}
                </div>

                <h1 style="margin:22px 0 10px;font-size:28px;line-height:1.2;color:#0f172a;">
                  ${escapeHtml(title)}
                </h1>

                <p style="margin:0;color:#475569;font-size:15px;line-height:1.7;">
                  ${escapeHtml(intro)}
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:26px;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;">
                  ${detailRows}
                </table>

                <div style="margin-top:24px;padding:18px;border-radius:16px;background:#f8fafc;color:#334155;font-size:14px;line-height:1.7;">
                  ${escapeHtml(message)}
                </div>

                <div style="margin-top:28px;text-align:center;">
                  <a href="${APP_URL}/accounts" style="display:inline-block;padding:14px 22px;border-radius:14px;background:#6d28d9;color:#ffffff;text-decoration:none;font-size:14px;font-weight:800;">
                    ${escapeHtml(buttonLabel)}
                  </a>
                </div>

                <p style="margin:28px 0 0;color:#94a3b8;font-size:12px;line-height:1.6;">
                  For your security, Novera Bank will never ask for your password, verification code or full card details by email.
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:20px 30px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;line-height:1.6;text-align:center;">
                © ${new Date().getUTCFullYear()} Novera Bank. All rights reserved.<br />
                Need help? Contact ${escapeHtml(REPLY_TO)}.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export type SendDepositUnconfirmedEmailInput = {
  depositId: string;
  reason: string;
};

export async function sendDepositUnconfirmedEmail({
  depositId,
  reason,
}: SendDepositUnconfirmedEmailInput): Promise<DepositEmailResult> {
  const normalizedReason =
    reason.trim();

  if (
    normalizedReason.length < 5 ||
    normalizedReason.length > 2_000
  ) {
    throw new Error(
      "A valid unconfirmed-payment reason is required.",
    );
  }

  const deposit =
    await getDepositEmailData(depositId);

  const subject =
    `Deposit could not be confirmed — ${deposit.reference}`;

  const userId =
    await getDepositUserId(
      deposit.depositId,
    );

  const trackingId =
    await createEmailTracking({
      userId,
      recipient:
        deposit.recipient,
      subject,
    });

  const amount = formatMoney(
    deposit.amount,
    deposit.currency,
  );

  const html = buildEmailShell({
    previewText:
      `We could not confirm deposit ${deposit.reference}.`,
    title:
      "We could not confirm your deposit",
    intro:
      `Hello ${deposit.customerName}, the payment information or proof submitted for this deposit could not be verified.`,
    statusLabel:
      "Payment not confirmed",
    statusTone: "warning",
    details: [
      {
        label:
          "Deposit amount",
        value: amount,
      },
      {
        label:
          "Deposit reference",
        value:
          deposit.reference,
      },
      {
        label: "Account",
        value:
          `${deposit.accountName} · ${maskAccountNumber(deposit.accountNumber)}`,
      },
      {
        label: "Amount credited",
        value: formatMoney(
          0,
          deposit.currency,
        ),
      },
    ],
    message:
      `Reason: ${normalizedReason} No funds were credited. Please review the payment details and contact Novera Support if you believe the payment was completed successfully.`,
    buttonLabel:
      "Open Novera",
  });

  const text = [
    `Hello ${deposit.customerName},`,
    "",
    "We could not confirm your deposit.",
    `Amount: ${amount}`,
    `Reference: ${deposit.reference}`,
    `Reason: ${normalizedReason}`,
    "",
    "No funds were credited to your account.",
    `Open Novera: ${APP_URL}/accounts`,
    "",
    "Novera Bank",
  ].join("\n");

  try {
    const response =
      await getResendClient().emails.send({
        from: FROM_ADDRESS,
        to: deposit.recipient,
        replyTo: REPLY_TO,
        subject,
        html,
        text,
        tags: [
          {
            name: "category",
            value: "deposit",
          },
          {
            name: "status",
            value: "unconfirmed",
          },
        ],
      });

    if (response.error) {
      throw new Error(
        response.error.message,
      );
    }

    const messageId =
      response.data?.id ?? null;

    await markEmailSent({
      trackingId,
      messageId,
    });

    return {
      sent: true,
      messageId,
      recipient:
        deposit.recipient,
      subject,
    };
  } catch (error) {
    await markEmailFailed({
      trackingId,
      error,
    });

    console.error(
      "[SEND_DEPOSIT_UNCONFIRMED_EMAIL_ERROR]",
      {
        depositId:
          deposit.depositId,
        reference:
          deposit.reference,
        recipient:
          deposit.recipient,
        error,
      },
    );

    throw error;
  }
}

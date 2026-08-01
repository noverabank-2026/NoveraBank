import type {
  WithdrawalComplianceStatus,
  WithdrawalMethodType,
  WithdrawalStatus,
} from "@prisma/client";

import {
  formatWithdrawCurrency,
  formatWithdrawalDate,
  formatWithdrawalMethodLabel,
  formatWithdrawalStatus,
  maskWithdrawIban,
} from "@/lib/withdraw/formatters";

type MailResult = {
  success: boolean;
  id?: string;
  error?: string;
};

export type WithdrawalMailContext = {
  email: string;
  firstName: string;
  reference: string;
  amount: string;
  currency: string;
  fee: string;
  totalDeduction: string;
  methodType: WithdrawalMethodType;
  methodName?: string | null;
  accountName: string;
  iban?: string | null;
  status: WithdrawalStatus;
  complianceStatus?: WithdrawalComplianceStatus | null;
  createdAt: Date | string;
  completedAt?: Date | string | null;
  processingTimeMinutes?: number | null;
};

export type WithdrawalFailedMailContext =
  WithdrawalMailContext & {
    failureReason: string;
  };

export type WithdrawalCancelledMailContext =
  WithdrawalMailContext & {
    cancellationReason?: string | null;
  };

type MailConfiguration = {
  apiKey: string;
  from: string;
  replyTo: string | null;
  appUrl: string;
};

type RenderWithdrawalEmailInput = {
  eyebrow: string;
  title: string;
  greeting: string;
  introduction: string;
  statusLabel: string;
  statusTone:
    | "violet"
    | "blue"
    | "green"
    | "red"
    | "amber"
    | "slate";
  context: WithdrawalMailContext;
  actionLabel?: string;
  actionUrl?: string;
  additionalMessage?: string;
  footerNote?: string;
};

const STATUS_COLORS: Record<
  RenderWithdrawalEmailInput["statusTone"],
  {
    background: string;
    border: string;
    text: string;
    dot: string;
  }
> = {
  violet: {
    background: "#f5f3ff",
    border: "#ddd6fe",
    text: "#6d28d9",
    dot: "#7c3aed",
  },
  blue: {
    background: "#eff6ff",
    border: "#bfdbfe",
    text: "#1d4ed8",
    dot: "#2563eb",
  },
  green: {
    background: "#ecfdf5",
    border: "#a7f3d0",
    text: "#047857",
    dot: "#10b981",
  },
  red: {
    background: "#fef2f2",
    border: "#fecaca",
    text: "#b91c1c",
    dot: "#ef4444",
  },
  amber: {
    background: "#fffbeb",
    border: "#fde68a",
    text: "#b45309",
    dot: "#f59e0b",
  },
  slate: {
    background: "#f8fafc",
    border: "#cbd5e1",
    text: "#334155",
    dot: "#64748b",
  },
};

function getMailConfiguration(): MailConfiguration {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  const from =
    process.env.MAIL_FROM_WITHDRAWALS?.trim() ||
    process.env.MAIL_FROM_PAYMENTS?.trim() ||
    process.env.MAIL_FROM_BANKING?.trim() ||
    "Novera Bank <payments@my-novera.com>";

  const replyTo =
    process.env.MAIL_REPLY_TO_SUPPORT?.trim() ||
    process.env.MAIL_REPLY_TO_BANKING?.trim() ||
    null;

  const appUrl =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://my-novera.com";

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  return {
    apiKey,
    from,
    replyTo,
    appUrl: appUrl.replace(/\/+$/, ""),
  };
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character] ?? character,
  );
}

function safeText(
  value: string | number | null | undefined,
  fallback = "Not available",
): string {
  if (value === null || value === undefined) {
    return fallback;
  }

  const normalized = String(value).trim();
  return normalized || fallback;
}

function getMethodLabel(
  context: WithdrawalMailContext,
): string {
  return (
    context.methodName?.trim() ||
    formatWithdrawalMethodLabel(context.methodType)
  );
}

function getProcessingLabel(
  processingTimeMinutes?: number | null,
): string {
  if (!processingTimeMinutes) {
    return "Processing time depends on the selected withdrawal method.";
  }

  if (processingTimeMinutes < 60) {
    return `Estimated processing time: ${processingTimeMinutes} minute${
      processingTimeMinutes === 1 ? "" : "s"
    }.`;
  }

  const hours = Math.ceil(processingTimeMinutes / 60);

  if (hours < 24) {
    return `Estimated processing time: ${hours} hour${
      hours === 1 ? "" : "s"
    }.`;
  }

  const days = Math.ceil(hours / 24);

  return `Estimated processing time: ${days} business day${
    days === 1 ? "" : "s"
  }.`;
}

function renderDetailRow(
  label: string,
  value: string,
  emphasize = false,
): string {
  return `
    <tr>
      <td style="padding:11px 0;color:#64748b;font-size:13px;line-height:1.5;vertical-align:top">
        ${escapeHtml(label)}
      </td>
      <td style="padding:11px 0;text-align:right;color:${
        emphasize ? "#5b21b6" : "#0f172a"
      };font-size:${emphasize ? "15px" : "13px"};line-height:1.5;font-weight:${
        emphasize ? "800" : "700"
      };vertical-align:top">
        ${escapeHtml(value)}
      </td>
    </tr>
  `;
}

function renderWithdrawalEmail({
  eyebrow,
  title,
  greeting,
  introduction,
  statusLabel,
  statusTone,
  context,
  actionLabel,
  actionUrl,
  additionalMessage,
  footerNote,
}: RenderWithdrawalEmailInput): string {
  const tone = STATUS_COLORS[statusTone];

  const methodLabel = getMethodLabel(context);
  const formattedAmount = formatWithdrawCurrency(
    context.amount,
    context.currency,
  );
  const formattedFee = formatWithdrawCurrency(
    context.fee,
    context.currency,
  );
  const formattedTotalDeduction = formatWithdrawCurrency(
    context.totalDeduction,
    context.currency,
  );
  const formattedCreatedAt = formatWithdrawalDate(
    context.createdAt,
  );
  const formattedCompletedAt = context.completedAt
    ? formatWithdrawalDate(context.completedAt)
    : null;
  const maskedIban = maskWithdrawIban(context.iban);
  const normalizedStatus = formatWithdrawalStatus(
    context.status,
  );

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">
      ${escapeHtml(introduction)}
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f8fafc">
      <tr>
        <td align="center" style="padding:32px 16px">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px">
            <tr>
              <td style="padding:0 0 18px;text-align:center">
                <div style="display:inline-block;font-size:18px;line-height:1;font-weight:900;letter-spacing:.12em;color:#111827">
                  NOVERA BANK
                </div>
              </td>
            </tr>

            <tr>
              <td style="background:#ffffff;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;box-shadow:0 16px 40px rgba(15,23,42,.06)">
                <div style="padding:28px;background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 55%,#2563eb 100%);color:#ffffff">
                  <div style="font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;opacity:.9">
                    ${escapeHtml(eyebrow)}
                  </div>
                  <h1 style="margin:10px 0 0;font-size:26px;line-height:1.25;font-weight:800">
                    ${escapeHtml(title)}
                  </h1>
                </div>

                <div style="padding:30px">
                  <p style="margin:0;font-size:15px;line-height:1.7;color:#0f172a">
                    ${escapeHtml(greeting)}
                  </p>

                  <p style="margin:14px 0 0;font-size:14px;line-height:1.75;color:#475569">
                    ${escapeHtml(introduction)}
                  </p>

                  <div style="margin-top:24px;padding:15px 16px;border-radius:14px;background:${tone.background};border:1px solid ${tone.border}">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="width:18px;vertical-align:middle">
                          <span style="display:inline-block;width:9px;height:9px;border-radius:999px;background:${tone.dot}"></span>
                        </td>
                        <td style="vertical-align:middle">
                          <div style="font-size:12px;color:${tone.text};font-weight:800;text-transform:uppercase;letter-spacing:.06em">
                            ${escapeHtml(statusLabel)}
                          </div>
                          <div style="margin-top:3px;font-size:13px;color:${tone.text};font-weight:600">
                            ${escapeHtml(normalizedStatus)}
                          </div>
                        </td>
                      </tr>
                    </table>
                  </div>

                  <div style="margin-top:24px;border:1px solid #e2e8f0;border-radius:16px;padding:8px 18px;background:#ffffff">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      ${renderDetailRow("Reference", context.reference)}
                      ${renderDetailRow("Withdrawal method", methodLabel)}
                      ${renderDetailRow("Source account", context.accountName)}
                      ${
                        maskedIban
                          ? renderDetailRow("Account", maskedIban)
                          : ""
                      }
                      ${renderDetailRow("Requested amount", formattedAmount)}
                      ${renderDetailRow("Processing fee", formattedFee)}
                      ${renderDetailRow(
                        "Total account deduction",
                        formattedTotalDeduction,
                        true,
                      )}
                      ${renderDetailRow("Submitted", formattedCreatedAt)}
                      ${
                        formattedCompletedAt
                          ? renderDetailRow(
                              "Completed",
                              formattedCompletedAt,
                            )
                          : ""
                      }
                    </table>
                  </div>

                  ${
                    additionalMessage
                      ? `<div style="margin-top:20px;padding:16px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0">
                          <p style="margin:0;font-size:13px;line-height:1.7;color:#475569">
                            ${escapeHtml(additionalMessage)}
                          </p>
                        </div>`
                      : ""
                  }

                  ${
                    actionLabel && actionUrl
                      ? `<div style="margin-top:26px;text-align:center">
                          <a href="${escapeHtml(actionUrl)}" style="display:inline-block;padding:14px 22px;border-radius:14px;background:#5b21b6;color:#ffffff;text-decoration:none;font-size:14px;font-weight:800">
                            ${escapeHtml(actionLabel)}
                          </a>
                        </div>`
                      : ""
                  }

                  <div style="margin-top:26px;padding-top:20px;border-top:1px solid #e2e8f0">
                    <p style="margin:0;font-size:12px;line-height:1.7;color:#64748b">
                      ${escapeHtml(
                        footerNote ||
                          "For your security, Novera Bank will never ask for your password, verification code or card PIN by email.",
                      )}
                    </p>
                  </div>
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding:18px 12px 0;text-align:center">
                <p style="margin:0;font-size:11px;line-height:1.7;color:#94a3b8">
                  This is an automated banking notification from Novera Bank.
                </p>
                <p style="margin:4px 0 0;font-size:11px;line-height:1.7;color:#94a3b8">
                  ${escapeHtml(getProcessingLabel(context.processingTimeMinutes))}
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

async function sendMail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<MailResult> {
  try {
    const configuration = getMailConfiguration();

    const response = await fetch(
      "https://api.resend.com/emails",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${configuration.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: configuration.from,
          to: [to],
          subject,
          html,
          ...(configuration.replyTo
            ? {
                reply_to: configuration.replyTo,
              }
            : {}),
        }),
        cache: "no-store",
      },
    );

    const payload = (await response
      .json()
      .catch(() => null)) as
      | {
          id?: string;
          message?: string;
        }
      | null;

    if (!response.ok) {
      console.error(
        "[WITHDRAW_MAIL_ERROR]",
        response.status,
        payload,
      );

      return {
        success: false,
        error:
          payload?.message ||
          "The withdrawal email could not be sent.",
      };
    }

    return {
      success: true,
      id: payload?.id,
    };
  } catch (error) {
    console.error(
      "[WITHDRAW_MAIL_UNEXPECTED_ERROR]",
      error,
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "The withdrawal email could not be sent.",
    };
  }
}

export async function sendWithdrawalSubmittedEmail(
  context: WithdrawalMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: `Withdrawal submitted — ${context.reference}`,
    html: renderWithdrawalEmail({
      eyebrow: "Withdrawal request",
      title: "Your withdrawal was submitted",
      greeting: `Hello ${safeText(context.firstName, "Customer")},`,
      introduction:
        "We received your withdrawal request. It is now being checked and prepared for processing.",
      statusLabel: "Current status",
      statusTone: "violet",
      context,
      actionLabel: "View withdrawal details",
      actionUrl: `${appUrl}/withdraw/history`,
      additionalMessage:
        "You will receive another notification when the withdrawal status changes.",
    }),
  });
}

export async function sendWithdrawalProcessingEmail(
  context: WithdrawalMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: `Withdrawal processing — ${context.reference}`,
    html: renderWithdrawalEmail({
      eyebrow: "Withdrawal update",
      title: "Your withdrawal is being processed",
      greeting: `Hello ${safeText(context.firstName, "Customer")},`,
      introduction:
        "Your withdrawal passed the initial checks and is now being processed through the selected withdrawal method.",
      statusLabel: "Processing",
      statusTone: "blue",
      context,
      actionLabel: "Track withdrawal",
      actionUrl: `${appUrl}/withdraw/history`,
      additionalMessage: getProcessingLabel(
        context.processingTimeMinutes,
      ),
    }),
  });
}

export async function sendWithdrawalCompletedEmail(
  context: WithdrawalMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: `Withdrawal completed — ${context.reference}`,
    html: renderWithdrawalEmail({
      eyebrow: "Withdrawal completed",
      title: "Your withdrawal is complete",
      greeting: `Hello ${safeText(context.firstName, "Customer")},`,
      introduction:
        "Your withdrawal was completed successfully. The funds have been sent through the selected withdrawal method.",
      statusLabel: "Completed",
      statusTone: "green",
      context,
      actionLabel: "View receipt",
      actionUrl: `${appUrl}/withdraw/history`,
      additionalMessage:
        "Depending on the receiving institution, the funds may take a short additional time to appear.",
    }),
  });
}

export async function sendWithdrawalFailedEmail(
  context: WithdrawalFailedMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: `Withdrawal failed — ${context.reference}`,
    html: renderWithdrawalEmail({
      eyebrow: "Withdrawal update",
      title: "Your withdrawal could not be completed",
      greeting: `Hello ${safeText(context.firstName, "Customer")},`,
      introduction:
        "We could not complete your withdrawal request. No further processing will take place for this request.",
      statusLabel: "Failed",
      statusTone: "red",
      context,
      actionLabel: "Review withdrawals",
      actionUrl: `${appUrl}/withdraw/history`,
      additionalMessage: `Reason: ${safeText(
        context.failureReason,
        "The withdrawal could not be completed.",
      )}`,
      footerNote:
        "If you do not recognize this withdrawal request, contact Novera Bank support immediately.",
    }),
  });
}

export async function sendWithdrawalCancelledEmail(
  context: WithdrawalCancelledMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: `Withdrawal cancelled — ${context.reference}`,
    html: renderWithdrawalEmail({
      eyebrow: "Withdrawal cancelled",
      title: "Your withdrawal was cancelled",
      greeting: `Hello ${safeText(context.firstName, "Customer")},`,
      introduction:
        "Your withdrawal request has been cancelled and will not be processed.",
      statusLabel: "Cancelled",
      statusTone: "slate",
      context,
      actionLabel: "Make a new withdrawal",
      actionUrl: `${appUrl}/withdraw`,
      additionalMessage:
        context.cancellationReason?.trim() ||
        "Any reserved amount linked to this withdrawal will be released according to the account processing rules.",
    }),
  });
}

export async function sendWithdrawalManualReviewEmail(
  context: WithdrawalMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: `Withdrawal under review — ${context.reference}`,
    html: renderWithdrawalEmail({
      eyebrow: "Security review",
      title: "Your withdrawal requires an additional review",
      greeting: `Hello ${safeText(context.firstName, "Customer")},`,
      introduction:
        "Your withdrawal request requires an additional security or compliance review before processing can continue.",
      statusLabel: "Under review",
      statusTone: "amber",
      context,
      actionLabel: "View withdrawal status",
      actionUrl: `${appUrl}/withdraw/history`,
      additionalMessage:
        "No action is required unless our team contacts you for more information.",
    }),
  });
}
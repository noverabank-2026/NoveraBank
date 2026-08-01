import type { KycMailContext } from "@/lib/kyc/types";

type MailResult = {
  success: boolean;
  id?: string;
  error?: string;
};

type KycRejectedMailContext = KycMailContext & {
  reason: string;
};

type KycMoreInformationMailContext = KycMailContext & {
  message: string;
};

function getMailConfiguration(): {
  apiKey: string;
  from: string;
  replyTo: string | null;
  appUrl: string;
} {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  const from =
    process.env.MAIL_FROM_KYC?.trim() ||
    process.env.MAIL_FROM_COMPLIANCE?.trim() ||
    "Novera Bank Compliance <compliance@my-novera.com>";

  const replyTo =
    process.env.MAIL_REPLY_TO_SUPPORT?.trim() || null;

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

function renderEmail({
  title,
  greeting,
  body,
  actionLabel,
  actionUrl,
  reference,
}: {
  title: string;
  greeting: string;
  body: string;
  actionLabel?: string;
  actionUrl?: string;
  reference: string;
}): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;background:#f8fafc;font-family:Arial,sans-serif;color:#0f172a">
    <div style="max-width:620px;margin:0 auto;padding:32px 16px">
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden">
        <div style="padding:24px;background:linear-gradient(135deg,#6d28d9,#4f46e5,#2563eb);color:#ffffff">
          <div style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Novera Bank</div>
          <h1 style="margin:10px 0 0;font-size:24px;line-height:1.2">${escapeHtml(title)}</h1>
        </div>
        <div style="padding:28px">
          <p style="margin:0 0 16px;font-size:15px;line-height:1.7">${escapeHtml(greeting)}</p>
          <p style="margin:0;font-size:14px;line-height:1.7;color:#475569">${escapeHtml(body)}</p>
          ${
            actionLabel && actionUrl
              ? `<div style="margin-top:24px">
                  <a href="${escapeHtml(actionUrl)}" style="display:inline-block;padding:13px 18px;border-radius:12px;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px">
                    ${escapeHtml(actionLabel)}
                  </a>
                </div>`
              : ""
          }
          <div style="margin-top:24px;padding:14px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0">
            <div style="font-size:11px;color:#64748b">Verification reference</div>
            <div style="margin-top:4px;font-size:13px;font-weight:700">${escapeHtml(reference)}</div>
          </div>
        </div>
      </div>
      <p style="margin:18px 0 0;text-align:center;font-size:11px;line-height:1.6;color:#94a3b8">
        This is an automated compliance notification from Novera Bank.
      </p>
    </div>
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

    const response = await fetch("https://api.resend.com/emails", {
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
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          id?: string;
          message?: string;
        }
      | null;

    if (!response.ok) {
      console.error("[KYC_MAIL_ERROR]", response.status, payload);

      return {
        success: false,
        error:
          payload?.message ||
          "The verification email could not be sent.",
      };
    }

    return {
      success: true,
      id: payload?.id,
    };
  } catch (error) {
    console.error("[KYC_MAIL_UNEXPECTED_ERROR]", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "The verification email could not be sent.",
    };
  }
}

export async function sendKycSubmittedEmail(
  context: KycMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: "Your identity verification has been submitted",
    html: renderEmail({
      title: "Verification submitted",
      greeting: `Hello ${context.firstName},`,
      body:
        "We received your identity verification information. Our compliance team will review it securely and notify you when a decision is available.",
      actionLabel: "View verification status",
      actionUrl: `${appUrl}/kyc/pending`,
      reference: context.reference,
    }),
  });
}

export async function sendKycApprovedEmail(
  context: KycMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: "Your Novera identity verification is complete",
    html: renderEmail({
      title: "Identity verified",
      greeting: `Hello ${context.firstName},`,
      body:
        "Your identity has been verified successfully. Your eligible Novera banking features are now available.",
      actionLabel: "Open dashboard",
      actionUrl: `${appUrl}/dashboard`,
      reference: context.reference,
    }),
  });
}

export async function sendKycRejectedEmail(
  context: KycRejectedMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: "Update required for your identity verification",
    html: renderEmail({
      title: "Verification unsuccessful",
      greeting: `Hello ${context.firstName},`,
      body: `We could not approve your verification. Reason: ${context.reason}`,
      actionLabel: "Review verification",
      actionUrl: `${appUrl}/kyc`,
      reference: context.reference,
    }),
  });
}

export async function sendKycMoreInformationEmail(
  context: KycMoreInformationMailContext,
): Promise<MailResult> {
  const { appUrl } = getMailConfiguration();

  return sendMail({
    to: context.email,
    subject: "Additional information is required",
    html: renderEmail({
      title: "Additional information required",
      greeting: `Hello ${context.firstName},`,
      body: context.message,
      actionLabel: "Update verification",
      actionUrl: `${appUrl}/kyc`,
      reference: context.reference,
    }),
  });
}

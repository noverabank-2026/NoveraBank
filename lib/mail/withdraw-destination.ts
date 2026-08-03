import type {
  WithdrawalDestinationView,
} from "@/lib/withdraw/destinations/types";

type MailResult = {
  success: boolean;
  id?: string;
  error?: string;
};

type WithdrawDestinationMailContext = {
  email: string;
  firstName: string;
  destination: WithdrawalDestinationView;
};

type WithdrawDestinationChangedMailContext =
  WithdrawDestinationMailContext & {
    changeLabel: string;
  };

type MailConfiguration = {
  apiKey: string;
  from: string;
  replyTo: string | null;
  appUrl: string;
};

function getMailConfiguration(): MailConfiguration {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  const from =
    process.env.MAIL_FROM_WITHDRAWALS?.trim() ||
    process.env.MAIL_FROM_COMPLIANCE?.trim() ||
    "Novera Bank <withdrawals@my-novera.com>";

  const replyTo =
    process.env.MAIL_REPLY_TO_SUPPORT?.trim() || null;

  const appUrl =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://my-novera.com";

  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY is not configured.",
    );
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

function getDestinationDisplayName(
  destination: WithdrawalDestinationView,
): string {
  return (
    destination.nickname ||
    destination.bankName ||
    destination.walletProvider ||
    destination.cardBrand ||
    "Withdrawal destination"
  );
}

function getDestinationMaskedIdentifier(
  destination: WithdrawalDestinationView,
): string {
  if (destination.maskedIban) {
    return destination.maskedIban;
  }

  if (destination.cardLast4) {
    return `•••• •••• •••• ${destination.cardLast4}`;
  }

  if (destination.maskedWalletIdentifier) {
    return destination.maskedWalletIdentifier;
  }

  return "Protected destination";
}

function getDestinationTypeLabel(
  destination: WithdrawalDestinationView,
): string {
  switch (destination.kind) {
    case "BANK_ACCOUNT":
      return "Bank account";
    case "PAYMENT_CARD":
      return "Payment card";
    case "MOBILE_WALLET":
      return "Mobile wallet";
    case "NOVERA_WALLET":
      return "Novera Wallet";
  }
}

function renderEmail({
  title,
  greeting,
  body,
  actionLabel,
  actionUrl,
  destination,
  notice,
}: {
  title: string;
  greeting: string;
  body: string;
  actionLabel: string;
  actionUrl: string;
  destination: WithdrawalDestinationView;
  notice?: string;
}): string {
  const destinationName =
    getDestinationDisplayName(destination);

  const maskedIdentifier =
    getDestinationMaskedIdentifier(destination);

  const destinationType =
    getDestinationTypeLabel(destination);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
    <div style="max-width:640px;margin:0 auto;padding:32px 16px">
      <div style="overflow:hidden;border:1px solid #e2e8f0;border-radius:24px;background:#ffffff;box-shadow:0 18px 45px rgba(15,23,42,.08)">
        <div style="padding:24px 28px;background:linear-gradient(135deg,#6d28d9,#4f46e5,#2563eb);color:#ffffff">
          <div style="font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase">
            Novera Bank
          </div>
          <h1 style="margin:10px 0 0;font-size:26px;line-height:1.25">
            ${escapeHtml(title)}
          </h1>
        </div>

        <div style="padding:28px">
          <p style="margin:0 0 16px;font-size:15px;line-height:1.7">
            ${escapeHtml(greeting)}
          </p>

          <p style="margin:0;font-size:14px;line-height:1.75;color:#475569">
            ${escapeHtml(body)}
          </p>

          <div style="margin-top:24px;border:1px solid #e2e8f0;border-radius:16px;background:#f8fafc;padding:18px">
            <div style="font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#64748b">
              Destination details
            </div>

            <div style="margin-top:14px">
              <div style="font-size:15px;font-weight:800;color:#0f172a">
                ${escapeHtml(destinationName)}
              </div>
              <div style="margin-top:5px;font-size:13px;color:#475569">
                ${escapeHtml(destinationType)}
              </div>
              <div style="margin-top:5px;font-size:13px;font-family:monospace;color:#334155">
                ${escapeHtml(maskedIdentifier)}
              </div>
            </div>

            <div style="margin-top:16px;padding-top:16px;border-top:1px solid #e2e8f0">
              <table role="presentation" style="width:100%;border-collapse:collapse">
                <tr>
                  <td style="padding:4px 0;font-size:12px;color:#64748b">Account holder</td>
                  <td style="padding:4px 0;text-align:right;font-size:12px;font-weight:700;color:#0f172a">
                    ${escapeHtml(destination.accountHolderName)}
                  </td>
                </tr>
                <tr>
                  <td style="padding:4px 0;font-size:12px;color:#64748b">Country</td>
                  <td style="padding:4px 0;text-align:right;font-size:12px;font-weight:700;color:#0f172a">
                    ${escapeHtml(destination.countryCode)}
                  </td>
                </tr>
                <tr>
                  <td style="padding:4px 0;font-size:12px;color:#64748b">Currency</td>
                  <td style="padding:4px 0;text-align:right;font-size:12px;font-weight:700;color:#0f172a">
                    ${escapeHtml(destination.currency)}
                  </td>
                </tr>
                <tr>
                  <td style="padding:4px 0;font-size:12px;color:#64748b">Status</td>
                  <td style="padding:4px 0;text-align:right;font-size:12px;font-weight:700;color:#0f172a">
                    ${destination.isVerified ? "Verified" : "Not verified"}
                  </td>
                </tr>
              </table>
            </div>
          </div>

          ${
            notice
              ? `<div style="margin-top:20px;border:1px solid #fde68a;border-radius:14px;background:#fffbeb;padding:14px">
                  <p style="margin:0;font-size:13px;line-height:1.6;color:#92400e">
                    ${escapeHtml(notice)}
                  </p>
                </div>`
              : ""
          }

          <div style="margin-top:24px">
            <a
              href="${escapeHtml(actionUrl)}"
              style="display:inline-block;border-radius:12px;background:#4f46e5;padding:13px 18px;font-size:14px;font-weight:800;color:#ffffff;text-decoration:none"
            >
              ${escapeHtml(actionLabel)}
            </a>
          </div>
        </div>
      </div>

      <p style="margin:18px 0 0;text-align:center;font-size:11px;line-height:1.7;color:#94a3b8">
        This is an automated security notification from Novera Bank.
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
    const configuration =
      getMailConfiguration();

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
                reply_to:
                  configuration.replyTo,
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
        "[WITHDRAW_DESTINATION_MAIL_ERROR]",
        response.status,
        payload,
      );

      return {
        success: false,
        error:
          payload?.message ||
          "The withdrawal destination email could not be sent.",
      };
    }

    return {
      success: true,
      id: payload?.id,
    };
  } catch (error) {
    console.error(
      "[WITHDRAW_DESTINATION_MAIL_UNEXPECTED_ERROR]",
      error,
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "The withdrawal destination email could not be sent.",
    };
  }
}

export async function sendWithdrawDestinationAddedEmail(
  context: WithdrawDestinationMailContext,
): Promise<MailResult> {
  const { appUrl } =
    getMailConfiguration();

  return sendMail({
    to: context.email,
    subject:
      "New withdrawal destination added",
    html: renderEmail({
      title:
        "Withdrawal destination added",
      greeting: `Hello ${context.firstName},`,
      body:
        "A new withdrawal destination has been added to your Novera Bank account.",
      actionLabel:
        "Review withdrawal destinations",
      actionUrl:
        `${appUrl}/withdraw/destinations`,
      destination: context.destination,
      notice:
        "If you did not add this destination, secure your account immediately and contact Novera Bank support.",
    }),
  });
}

export async function sendWithdrawDestinationVerifiedEmail(
  context: WithdrawDestinationMailContext,
): Promise<MailResult> {
  const { appUrl } =
    getMailConfiguration();

  return sendMail({
    to: context.email,
    subject:
      "Withdrawal destination verified",
    html: renderEmail({
      title:
        "Withdrawal destination verified",
      greeting: `Hello ${context.firstName},`,
      body:
        "Your withdrawal destination has been verified successfully and can now be used for eligible withdrawals.",
      actionLabel:
        "Open withdrawal page",
      actionUrl: `${appUrl}/withdraw`,
      destination: context.destination,
    }),
  });
}

export async function sendWithdrawDestinationUpdatedEmail(
  context: WithdrawDestinationChangedMailContext,
): Promise<MailResult> {
  const { appUrl } =
    getMailConfiguration();

  return sendMail({
    to: context.email,
    subject:
      "Withdrawal destination updated",
    html: renderEmail({
      title:
        "Withdrawal destination updated",
      greeting: `Hello ${context.firstName},`,
      body:
        `Your withdrawal destination was updated. Change: ${context.changeLabel}.`,
      actionLabel:
        "Review destination",
      actionUrl:
        `${appUrl}/withdraw/destinations/${context.destination.id}`,
      destination: context.destination,
      notice:
        "If you did not make this change, secure your account immediately and contact Novera Bank support.",
    }),
  });
}

export async function sendWithdrawDestinationDefaultEmail(
  context: WithdrawDestinationMailContext,
): Promise<MailResult> {
  const { appUrl } =
    getMailConfiguration();

  return sendMail({
    to: context.email,
    subject:
      "Default withdrawal destination changed",
    html: renderEmail({
      title:
        "Default destination updated",
      greeting: `Hello ${context.firstName},`,
      body:
        "This destination is now your default withdrawal destination.",
      actionLabel:
        "Review withdrawal destinations",
      actionUrl:
        `${appUrl}/withdraw/destinations`,
      destination: context.destination,
    }),
  });
}

export async function sendWithdrawDestinationDeactivatedEmail(
  context: WithdrawDestinationMailContext,
): Promise<MailResult> {
  const { appUrl } =
    getMailConfiguration();

  return sendMail({
    to: context.email,
    subject:
      "Withdrawal destination deactivated",
    html: renderEmail({
      title:
        "Withdrawal destination deactivated",
      greeting: `Hello ${context.firstName},`,
      body:
        "This withdrawal destination has been deactivated and can no longer be used until it is reactivated.",
      actionLabel:
        "Review destination",
      actionUrl:
        `${appUrl}/withdraw/destinations/${context.destination.id}`,
      destination: context.destination,
    }),
  });
}

export async function sendWithdrawDestinationRemovedEmail(
  context: WithdrawDestinationMailContext,
): Promise<MailResult> {
  const { appUrl } =
    getMailConfiguration();

  return sendMail({
    to: context.email,
    subject:
      "Withdrawal destination removed",
    html: renderEmail({
      title:
        "Withdrawal destination removed",
      greeting: `Hello ${context.firstName},`,
      body:
        "A withdrawal destination has been removed from your Novera Bank account.",
      actionLabel:
        "Review withdrawal destinations",
      actionUrl:
        `${appUrl}/withdraw/destinations`,
      destination: context.destination,
      notice:
        "If you did not remove this destination, secure your account immediately and contact Novera Bank support.",
    }),
  });
}
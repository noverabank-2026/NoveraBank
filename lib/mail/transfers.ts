import { TRANSFER_MAIL_FROM } from "@/lib/transfers/constants";
import type { TransferMailContext } from "@/lib/transfers/types";
import { renderTransferFailedEmail } from "@/lib/mail/templates/transfer-failed-email";
import { renderTransferReceivedEmail } from "@/lib/mail/templates/transfer-received-email";
import { renderTransferReversedEmail } from "@/lib/mail/templates/transfer-reversed-email";
import { renderTransferSentEmail } from "@/lib/mail/templates/transfer-sent-email";

type MailResult = {
  success: boolean;
  id?: string;
  error?: string;
};

type TransferConfirmationCodeEmailInput = {
  to: string;
  firstName: string;
  code: string;
  formattedAmount: string;
  recipientName: string;
  reference?: string | null;
  expiresInMinutes?: number;
};

type MailConfiguration = {
  apiKey: string;
  from: string;
  replyTo?: string;
  appUrl: string;
};

function getMailConfiguration(): MailConfiguration {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  return {
    apiKey,
    from:
      process.env.MAIL_FROM_TRANSFERS?.trim() ||
      TRANSFER_MAIL_FROM,
    replyTo:
      process.env.MAIL_REPLY_TO_SUPPORT?.trim() ||
      undefined,
    appUrl: (
      process.env.APP_URL?.trim() ||
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      "https://my-novera.com"
    ).replace(/\/+$/, ""),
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

function renderTransferConfirmationCodeEmail({
  firstName,
  code,
  formattedAmount,
  recipientName,
  reference,
  expiresInMinutes = 10,
}: Omit<TransferConfirmationCodeEmailInput, "to">): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Confirm your Novera transfer</title>
  </head>
  <body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">
      Use this verification code to confirm your Novera transfer.
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;background:#f8fafc">
      <tbody>
        <tr>
          <td align="center" style="padding:32px 16px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:620px;background:#ffffff;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;box-shadow:0 18px 50px rgba(15,23,42,.08)">
              <tbody>
                <tr>
                  <td style="padding:28px;background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 55%,#2563eb 100%);color:#ffffff">
                    <div style="font-size:12px;line-height:18px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">Novera Bank</div>
                    <h1 style="margin:12px 0 0;font-size:28px;line-height:34px;font-weight:800">Confirm your transfer</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding:30px 28px 32px">
                    <p style="margin:0 0 16px;font-size:15px;line-height:24px">Hello ${escapeHtml(firstName)},</p>
                    <p style="margin:0 0 16px;font-size:15px;line-height:24px;color:#475569">
                      Use the verification code below to confirm your transfer of
                      <strong style="color:#0f172a">${escapeHtml(formattedAmount)}</strong>
                      to
                      <strong style="color:#0f172a">${escapeHtml(recipientName)}</strong>.
                    </p>
                    <div style="margin:26px 0;padding:22px;text-align:center;border-radius:18px;background:#f5f3ff;border:1px solid #ddd6fe">
                      <div style="font-size:12px;line-height:18px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#7c3aed">Verification code</div>
                      <div style="margin-top:10px;font-size:38px;line-height:44px;font-weight:800;letter-spacing:.24em;color:#4c1d95">${escapeHtml(code)}</div>
                    </div>
                    <p style="margin:0 0 16px;font-size:14px;line-height:22px;color:#64748b">
                      This code expires in ${expiresInMinutes} minutes and can only be used once.
                    </p>
                    ${
                      reference
                        ? `<div style="margin-top:20px;padding:14px 16px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0">
                            <div style="font-size:11px;line-height:16px;color:#64748b">Transfer reference</div>
                            <div style="margin-top:4px;font-size:13px;line-height:20px;font-weight:700;color:#0f172a">${escapeHtml(reference)}</div>
                           </div>`
                        : ""
                    }
                    <div style="margin-top:24px;padding:16px;border-radius:14px;background:#fff7ed;border:1px solid #fed7aa">
                      <p style="margin:0;font-size:13px;line-height:21px;color:#9a3412">
                        If you did not initiate this transfer, do not share this code and contact Novera Bank support immediately.
                      </p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:22px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;text-align:center">
                    <p style="margin:0;font-size:12px;line-height:19px;color:#64748b">
                      This is an automated security message from Novera Bank.
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>
  </body>
</html>`;
}

async function sendMail(
  to: string,
  subject: string,
  html: string,
): Promise<MailResult> {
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
          ? { reply_to: configuration.replyTo }
          : {}),
      }),
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => null)) as
      | { id?: string; message?: string }
      | null;

    if (!response.ok) {
      const error =
        payload?.message ||
        "Email delivery failed.";

      console.error("[TRANSFER_MAIL_ERROR]", {
        status: response.status,
        to,
        subject,
        payload,
      });

      return {
        success: false,
        error,
      };
    }

    return {
      success: true,
      id: payload?.id,
    };
  } catch (error) {
    console.error(
      "[TRANSFER_MAIL_UNEXPECTED_ERROR]",
      error,
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Email delivery failed.",
    };
  }
}

export async function sendTransferConfirmationCodeEmail(
  input: TransferConfirmationCodeEmailInput,
): Promise<MailResult> {
  return sendMail(
    input.to,
    "Confirm your Novera transfer",
    renderTransferConfirmationCodeEmail({
      firstName: input.firstName,
      code: input.code,
      formattedAmount: input.formattedAmount,
      recipientName: input.recipientName,
      reference: input.reference,
      expiresInMinutes: input.expiresInMinutes ?? 10,
    }),
  );
}

export async function sendCompletedTransferEmails(
  context: TransferMailContext,
) {
  const configuration = getMailConfiguration();
  const senderUrl = `${configuration.appUrl}/transfers/${context.transferId}`;
  const recipientUrl = `${configuration.appUrl}/dashboard`;

  const [sender, recipient] = await Promise.all([
    sendMail(
      context.sender.email,
      "Your Novera transfer was completed",
      renderTransferSentEmail({
        firstName: context.sender.firstName,
        counterpartyName: context.recipient.fullName,
        formattedAmount: context.formattedAmount,
        reference: context.reference,
        date: context.completedAt,
        account: context.sender.maskedAccount,
        actionUrl: senderUrl,
      }),
    ),
    sendMail(
      context.recipient.email,
      "You received money in your Novera account",
      renderTransferReceivedEmail({
        firstName: context.recipient.firstName,
        counterpartyName: context.sender.fullName,
        formattedAmount: context.formattedAmount,
        reference: context.reference,
        date: context.completedAt,
        account: context.recipient.maskedAccount,
        actionUrl: recipientUrl,
      }),
    ),
  ]);

  return { sender, recipient };
}

export async function sendTransferFailedEmail(
  to: string,
  input: Parameters<typeof renderTransferFailedEmail>[0],
) {
  return sendMail(
    to,
    "Your Novera transfer could not be completed",
    renderTransferFailedEmail(input),
  );
}

export async function sendTransferReversedEmail(
  to: string,
  input: Parameters<typeof renderTransferReversedEmail>[0],
) {
  return sendMail(
    to,
    "Your Novera transfer was reversed",
    renderTransferReversedEmail(input),
  );
}
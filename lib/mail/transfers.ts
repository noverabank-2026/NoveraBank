import { TRANSFER_MAIL_FROM } from "@/lib/transfers/constants";
import type { TransferMailContext } from "@/lib/transfers/types";
import { renderTransferSentEmail } from "@/lib/mail/templates/transfer-sent-email";
import { renderTransferReceivedEmail } from "@/lib/mail/templates/transfer-received-email";
import { renderTransferFailedEmail } from "@/lib/mail/templates/transfer-failed-email";
import { renderTransferReversedEmail } from "@/lib/mail/templates/transfer-reversed-email";

type MailResult = { success: boolean; id?: string; error?: string };

function config() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");

  return {
    apiKey,
    from: process.env.MAIL_FROM_TRANSFERS?.trim() || TRANSFER_MAIL_FROM,
    replyTo: process.env.MAIL_REPLY_TO_SUPPORT?.trim() || undefined,
    appUrl: (
      process.env.APP_URL?.trim() ||
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      "https://my-novera.com"
    ).replace(/\/+$/, ""),
  };
}

async function send(to: string, subject: string, html: string): Promise<MailResult> {
  try {
    const c = config();
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${c.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: c.from,
        to: [to],
        subject,
        html,
        ...(c.replyTo ? { reply_to: c.replyTo } : {}),
      }),
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => null)) as
      | { id?: string; message?: string }
      | null;

    if (!response.ok) {
      return { success: false, error: payload?.message || "Email delivery failed." };
    }

    return { success: true, id: payload?.id };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Email delivery failed.",
    };
  }
}

export async function sendCompletedTransferEmails(context: TransferMailContext) {
  const c = config();
  const senderUrl = `${c.appUrl}/transfers/${context.transferId}`;
  const recipientUrl = `${c.appUrl}/dashboard`;

  const [sender, recipient] = await Promise.all([
    send(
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
    send(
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
  return send(to, "Your Novera transfer could not be completed", renderTransferFailedEmail(input));
}

export async function sendTransferReversedEmail(
  to: string,
  input: Parameters<typeof renderTransferReversedEmail>[0],
) {
  return send(to, "Your Novera transfer was reversed", renderTransferReversedEmail(input));
}

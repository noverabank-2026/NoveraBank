import {
  renderCardActivatedEmail,
  type CardActivatedEmailInput,
} from "@/lib/mail/templates/card-activated-email";
import {
  renderCardLockedEmail,
  type CardLockedEmailInput,
} from "@/lib/mail/templates/card-locked-email";
import {
  renderCardUnlockedEmail,
  type CardUnlockedEmailInput,
} from "@/lib/mail/templates/card-unlocked-email";
import {
  renderPhysicalCardApprovedEmail,
  type PhysicalCardApprovedEmailInput,
} from "@/lib/mail/templates/physical-card-approved-email";
import {
  renderPhysicalCardDeliveredEmail,
  type PhysicalCardDeliveredEmailInput,
} from "@/lib/mail/templates/physical-card-delivered-email";
import {
  renderPhysicalCardRequestedEmail,
  type PhysicalCardRequestedEmailInput,
} from "@/lib/mail/templates/physical-card-requested-email";
import {
  renderPhysicalCardShippedEmail,
  type PhysicalCardShippedEmailInput,
} from "@/lib/mail/templates/physical-card-shipped-email";

export type CardMailDeliveryResult = {
  success: boolean;
  id?: string;
  error?: string;
};

type SendCardEmailInput = {
  to: string;
  subject: string;
  html: string;
};

function getCardMailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  return {
    apiKey,
    from:
      process.env.MAIL_FROM_CARDS?.trim() ||
      "Novera Bank Cards <cards@my-novera.com>",
    replyTo:
      process.env.MAIL_REPLY_TO_SUPPORT?.trim() ||
      undefined,
  };
}

async function sendCardEmail({
  to,
  subject,
  html,
}: SendCardEmailInput): Promise<CardMailDeliveryResult> {
  try {
    const config = getCardMailConfig();

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: config.from,
        to: [to],
        subject,
        html,
        ...(config.replyTo ? { reply_to: config.replyTo } : {}),
      }),
    });

    const payload = (await response.json().catch(() => null)) as
      | { id?: string; message?: string }
      | null;

    if (!response.ok) {
      return {
        success: false,
        error: payload?.message || "Card email delivery failed.",
      };
    }

    return { success: true, id: payload?.id };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Card email delivery failed.",
    };
  }
}

export function sendPhysicalCardRequestedEmail(
  to: string,
  input: PhysicalCardRequestedEmailInput,
) {
  return sendCardEmail({
    to,
    subject: "Your Novera physical card request was received",
    html: renderPhysicalCardRequestedEmail(input),
  });
}

export function sendPhysicalCardApprovedEmail(
  to: string,
  input: PhysicalCardApprovedEmailInput,
) {
  return sendCardEmail({
    to,
    subject: "Your Novera card request was approved",
    html: renderPhysicalCardApprovedEmail(input),
  });
}

export function sendPhysicalCardShippedEmail(
  to: string,
  input: PhysicalCardShippedEmailInput,
) {
  return sendCardEmail({
    to,
    subject: "Your Novera card is on its way",
    html: renderPhysicalCardShippedEmail(input),
  });
}

export function sendPhysicalCardDeliveredEmail(
  to: string,
  input: PhysicalCardDeliveredEmailInput,
) {
  return sendCardEmail({
    to,
    subject: "Your Novera card has been delivered",
    html: renderPhysicalCardDeliveredEmail(input),
  });
}

export function sendCardActivatedEmail(
  to: string,
  input: CardActivatedEmailInput,
) {
  return sendCardEmail({
    to,
    subject: "Your Novera card is now active",
    html: renderCardActivatedEmail(input),
  });
}

export function sendCardLockedEmail(
  to: string,
  input: CardLockedEmailInput,
) {
  return sendCardEmail({
    to,
    subject: "Your Novera card was locked",
    html: renderCardLockedEmail(input),
  });
}

export function sendCardUnlockedEmail(
  to: string,
  input: CardUnlockedEmailInput,
) {
  return sendCardEmail({
    to,
    subject: "Your Novera card was unlocked",
    html: renderCardUnlockedEmail(input),
  });
}

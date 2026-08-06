import {
  profileEmailChangedTemplate,
  type ProfileEmailChangedTemplateInput,
} from "@/lib/mail/templates/profile-email-changed";
import {
  profileEmailVerificationTemplate,
  type ProfileEmailVerificationTemplateInput,
} from "@/lib/mail/templates/profile-email-verification";
import {
  profilePasswordChangedTemplate,
  type ProfilePasswordChangedTemplateInput,
} from "@/lib/mail/templates/profile-password-changed";

export type ProfileMailResult = {
  success: boolean;
  id?: string;
  error?: string;
};

type MailConfiguration = {
  apiKey: string;
  from: string;
  replyTo: string | null;
  appUrl: string;
  supportEmail: string;
};

function getProfileMailConfiguration(): MailConfiguration {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const from =
    process.env.MAIL_FROM_PROFILE?.trim() ||
    process.env.MAIL_FROM_SECURITY?.trim() ||
    "Novera Bank <security@my-novera.com>";

  const replyTo =
    process.env.MAIL_REPLY_TO_SUPPORT?.trim() ||
    process.env.MAIL_SUPPORT_ADDRESS?.trim() ||
    null;

  const appUrl = (
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://my-novera.com"
  ).replace(/\/+$/, "");

  const supportEmail =
    process.env.MAIL_SUPPORT_ADDRESS?.trim() ||
    replyTo ||
    "support@my-novera.com";

  return {
    apiKey,
    from,
    replyTo,
    appUrl,
    supportEmail,
  };
}

async function sendProfileMail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<ProfileMailResult> {
  try {
    const configuration = getProfileMailConfiguration();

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
        text,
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
      console.error("[PROFILE_MAIL_ERROR]", response.status, payload);

      return {
        success: false,
        error:
          payload?.message ||
          "The profile notification email could not be sent.",
      };
    }

    return {
      success: true,
      id: payload?.id,
    };
  } catch (error) {
    console.error("[PROFILE_MAIL_UNEXPECTED_ERROR]", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "The profile notification email could not be sent.",
    };
  }
}

export async function sendProfileEmailVerification({
  to,
  firstName,
  verificationCode,
  expiresInMinutes = 10,
}: {
  to: string;
  firstName: string;
  verificationCode: string;
  expiresInMinutes?: number;
}): Promise<ProfileMailResult> {
  const configuration = getProfileMailConfiguration();

  const templateInput: ProfileEmailVerificationTemplateInput = {
    firstName,
    verificationCode,
    expiresInMinutes,
    supportEmail: configuration.supportEmail,
  };

  const template = profileEmailVerificationTemplate(templateInput);

  return sendProfileMail({
    to,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

export async function sendProfileEmailChanged({
  to,
  firstName,
  newEmail,
  changedAt = new Date(),
}: {
  to: string;
  firstName: string;
  newEmail: string;
  changedAt?: Date | string;
}): Promise<ProfileMailResult> {
  const configuration = getProfileMailConfiguration();

  const templateInput: ProfileEmailChangedTemplateInput = {
    firstName,
    newEmail,
    changedAt,
    supportUrl: `${configuration.appUrl}/help`,
    supportEmail: configuration.supportEmail,
  };

  const template = profileEmailChangedTemplate(templateInput);

  return sendProfileMail({
    to,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

export async function sendProfilePasswordChanged({
  to,
  firstName,
  changedAt = new Date(),
}: {
  to: string;
  firstName: string;
  changedAt?: Date | string;
}): Promise<ProfileMailResult> {
  const configuration = getProfileMailConfiguration();

  const templateInput: ProfilePasswordChangedTemplateInput = {
    firstName,
    changedAt,
    supportUrl: `${configuration.appUrl}/help`,
    supportEmail: configuration.supportEmail,
  };

  const template = profilePasswordChangedTemplate(templateInput);

  return sendProfileMail({
    to,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

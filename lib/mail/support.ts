import {
  supportLiveChatMessageTemplate,
  type SupportLiveChatMessageTemplateInput,
} from "@/lib/mail/templates/support-live-chat-message";
import {
  supportTicketCreatedTemplate,
  type SupportTicketCreatedTemplateInput,
} from "@/lib/mail/templates/support-ticket-created";
import {
  supportTicketReplyTemplate,
  type SupportTicketReplyTemplateInput,
} from "@/lib/mail/templates/support-ticket-reply";
import {
  supportTicketResolvedTemplate,
  type SupportTicketResolvedTemplateInput,
} from "@/lib/mail/templates/support-ticket-resolved";
import {
  supportTicketUpdatedTemplate,
  type SupportTicketUpdatedTemplateInput,
} from "@/lib/mail/templates/support-ticket-updated";

export type SupportMailResult = {
  success: boolean;
  id?: string;
  error?: string;
};

type SupportMailConfiguration = {
  apiKey: string;
  from: string;
  replyTo: string;
  appUrl: string;
  supportEmail: string;
  supportPhones: string[];
};

function getSupportMailConfiguration(): SupportMailConfiguration {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const supportEmail =
    process.env.MAIL_SUPPORT_ADDRESS?.trim() ||
    "support@my-novera.com";

  const from =
    process.env.MAIL_FROM_SUPPORT?.trim() ||
    `Novera Bank Support <${supportEmail}>`;

  const replyTo =
    process.env.MAIL_REPLY_TO_SUPPORT?.trim() ||
    supportEmail;

  const appUrl = (
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://my-novera.com"
  ).replace(/\/+$/, "");

  const supportPhones = [
    process.env.SUPPORT_PHONE_UK?.trim() || "+447520653956",
    process.env.SUPPORT_PHONE_CA?.trim() || "+12268282296",
  ];

  return {
    apiKey,
    from,
    replyTo,
    appUrl,
    supportEmail,
    supportPhones,
  };
}

async function sendSupportMail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<SupportMailResult> {
  try {
    const configuration = getSupportMailConfiguration();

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
        reply_to: configuration.replyTo,
      }),
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => null)) as
      | { id?: string; message?: string }
      | null;

    if (!response.ok) {
      console.error("[SUPPORT_MAIL_ERROR]", response.status, payload);

      return {
        success: false,
        error:
          payload?.message ||
          "The support notification email could not be sent.",
      };
    }

    return {
      success: true,
      id: payload?.id,
    };
  } catch (error) {
    console.error("[SUPPORT_MAIL_UNEXPECTED_ERROR]", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "The support notification email could not be sent.",
    };
  }
}

export async function sendSupportTicketCreatedEmail({
  to,
  firstName,
  ticketNumber,
  category,
  subject,
  createdAt = new Date(),
}: {
  to: string;
  firstName: string;
  ticketNumber: string;
  category: string;
  subject: string;
  createdAt?: Date | string;
}): Promise<SupportMailResult> {
  const configuration = getSupportMailConfiguration();

  const input: SupportTicketCreatedTemplateInput = {
    firstName,
    ticketNumber,
    category,
    subject,
    createdAt,
    ticketUrl: `${configuration.appUrl}/support/tickets/${ticketNumber}`,
    supportEmail: configuration.supportEmail,
    supportPhones: configuration.supportPhones,
  };

  return sendSupportMail({
    to,
    ...supportTicketCreatedTemplate(input),
  });
}

export async function sendSupportTicketReplyEmail({
  to,
  firstName,
  ticketNumber,
  agentName,
  replyPreview,
  repliedAt = new Date(),
}: {
  to: string;
  firstName: string;
  ticketNumber: string;
  agentName?: string;
  replyPreview: string;
  repliedAt?: Date | string;
}): Promise<SupportMailResult> {
  const configuration = getSupportMailConfiguration();

  const input: SupportTicketReplyTemplateInput = {
    firstName,
    ticketNumber,
    agentName,
    replyPreview,
    repliedAt,
    ticketUrl: `${configuration.appUrl}/support/tickets/${ticketNumber}`,
    supportEmail: configuration.supportEmail,
    supportPhones: configuration.supportPhones,
  };

  return sendSupportMail({
    to,
    ...supportTicketReplyTemplate(input),
  });
}

export async function sendSupportTicketUpdatedEmail({
  to,
  firstName,
  ticketNumber,
  status,
  message,
  updatedAt = new Date(),
}: {
  to: string;
  firstName: string;
  ticketNumber: string;
  status: string;
  message?: string;
  updatedAt?: Date | string;
}): Promise<SupportMailResult> {
  const configuration = getSupportMailConfiguration();

  const input: SupportTicketUpdatedTemplateInput = {
    firstName,
    ticketNumber,
    status,
    message,
    updatedAt,
    ticketUrl: `${configuration.appUrl}/support/tickets/${ticketNumber}`,
    supportEmail: configuration.supportEmail,
    supportPhones: configuration.supportPhones,
  };

  return sendSupportMail({
    to,
    ...supportTicketUpdatedTemplate(input),
  });
}

export async function sendSupportTicketResolvedEmail({
  to,
  firstName,
  ticketNumber,
  resolutionSummary,
  resolvedAt = new Date(),
}: {
  to: string;
  firstName: string;
  ticketNumber: string;
  resolutionSummary?: string;
  resolvedAt?: Date | string;
}): Promise<SupportMailResult> {
  const configuration = getSupportMailConfiguration();

  const input: SupportTicketResolvedTemplateInput = {
    firstName,
    ticketNumber,
    resolutionSummary,
    resolvedAt,
    ticketUrl: `${configuration.appUrl}/support/tickets/${ticketNumber}`,
    supportEmail: configuration.supportEmail,
    supportPhones: configuration.supportPhones,
  };

  return sendSupportMail({
    to,
    ...supportTicketResolvedTemplate(input),
  });
}

export async function sendSupportLiveChatMessageEmail({
  to,
  firstName,
  agentName,
  messagePreview,
  sentAt = new Date(),
}: {
  to: string;
  firstName: string;
  agentName?: string;
  messagePreview: string;
  sentAt?: Date | string;
}): Promise<SupportMailResult> {
  const configuration = getSupportMailConfiguration();

  const input: SupportLiveChatMessageTemplateInput = {
    firstName,
    agentName,
    messagePreview,
    sentAt,
    chatUrl: `${configuration.appUrl}/support/live-chat`,
    supportEmail: configuration.supportEmail,
    supportPhones: configuration.supportPhones,
  };

  return sendSupportMail({
    to,
    ...supportLiveChatMessageTemplate(input),
  });
}

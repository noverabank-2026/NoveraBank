export type SupportMailTemplate = {
  subject: string;
  html: string;
  text: string;
};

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

function formatDate(value?: Date | string): string {
  const date =
    value instanceof Date ? value : value ? new Date(value) : new Date();

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

function renderSupportEmail({
  title,
  greeting,
  body,
  details,
  actionLabel,
  actionUrl,
  supportEmail,
  supportPhones,
  accent = "linear-gradient(135deg,#6d28d9,#4f46e5,#2563eb)",
}: {
  title: string;
  greeting: string;
  body: string;
  details?: Array<{ label: string; value: string }>;
  actionLabel: string;
  actionUrl: string;
  supportEmail: string;
  supportPhones: string[];
  accent?: string;
}): string {
  const detailRows = details?.map(
    (item) => `
      <tr>
        <td style="padding:12px 14px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px">${escapeHtml(item.label)}</td>
        <td align="right" style="padding:12px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:700">${escapeHtml(item.value)}</td>
      </tr>`,
  ).join("") ?? "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;background:#f5f7fb;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
  <div style="max-width:640px;margin:0 auto;padding:32px 16px">
    <div style="overflow:hidden;border:1px solid #e2e8f0;border-radius:24px;background:#ffffff;box-shadow:0 18px 50px rgba(15,23,42,.08)">
      <div style="padding:28px;background:${accent};color:#ffffff">
        <div style="font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">Novera Bank Support</div>
        <h1 style="margin:12px 0 0;font-size:26px;line-height:1.25">${escapeHtml(title)}</h1>
      </div>
      <div style="padding:30px 28px">
        <p style="margin:0 0 16px;font-size:15px;line-height:24px">${escapeHtml(greeting)}</p>
        <p style="margin:0;font-size:15px;line-height:24px;color:#475569">${escapeHtml(body)}</p>
        ${
          detailRows
            ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;margin-top:24px;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden">${detailRows}</table>`
            : ""
        }
        <div style="margin-top:24px">
          <a href="${escapeHtml(actionUrl)}" style="display:inline-block;padding:14px 20px;border-radius:14px;background:#4f46e5;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700">${escapeHtml(actionLabel)}</a>
        </div>
      </div>
      <div style="padding:22px 28px;border-top:1px solid #e2e8f0;background:#f8fafc;text-align:center">
        <p style="margin:0;font-size:12px;line-height:19px;color:#64748b">
          Email: <a href="mailto:${escapeHtml(supportEmail)}" style="color:#4f46e5;text-decoration:none;font-weight:700">${escapeHtml(supportEmail)}</a>
        </p>
        <p style="margin:6px 0 0;font-size:12px;line-height:19px;color:#64748b">
          Phone: ${supportPhones.map(escapeHtml).join(" &nbsp;•&nbsp; ")}
        </p>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export type SupportTicketCreatedTemplateInput = {
  firstName: string;
  ticketNumber: string;
  category: string;
  subject: string;
  createdAt?: Date | string;
  ticketUrl: string;
  supportEmail?: string;
  supportPhones?: string[];
};

export function supportTicketCreatedTemplate({
  firstName,
  ticketNumber,
  category,
  subject,
  createdAt,
  ticketUrl,
  supportEmail = "support@my-novera.com",
  supportPhones = ["+447520653956", "+12268282296"],
}: SupportTicketCreatedTemplateInput): SupportMailTemplate {
  const emailSubject = `Support request ${ticketNumber} received`;

  return {
    subject: emailSubject,
    html: renderSupportEmail({
      title: "Support request received",
      greeting: `Hello ${firstName},`,
      body: "We have received your support request. Our team will review it and reply as soon as possible.",
      details: [
        { label: "Ticket", value: ticketNumber },
        { label: "Category", value: category },
        { label: "Subject", value: subject },
        { label: "Created", value: `${formatDate(createdAt)} UTC` },
      ],
      actionLabel: "View support request",
      actionUrl: ticketUrl,
      supportEmail,
      supportPhones,
    }),
    text: [
      `Hello ${firstName},`,
      "",
      "We have received your Novera Bank support request.",
      `Ticket: ${ticketNumber}`,
      `Category: ${category}`,
      `Subject: ${subject}`,
      `Created: ${formatDate(createdAt)} UTC`,
      "",
      `View ticket: ${ticketUrl}`,
      `Email: ${supportEmail}`,
      `Phone: ${supportPhones.join(" / ")}`,
    ].join("\n"),
  };
}

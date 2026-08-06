export type ProfilePasswordChangedTemplateInput = {
  firstName: string;
  changedAt?: Date | string;
  supportUrl?: string;
  supportEmail?: string;
};

export type MailTemplate = {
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
  const date = value instanceof Date ? value : value ? new Date(value) : new Date();

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

export function profilePasswordChangedTemplate({
  firstName,
  changedAt,
  supportUrl = "https://my-novera.com/help",
  supportEmail = "support@my-novera.com",
}: ProfilePasswordChangedTemplateInput): MailTemplate {
  const safeFirstName = escapeHtml(firstName);
  const safeChangedAt = escapeHtml(formatDate(changedAt));
  const safeSupportUrl = escapeHtml(supportUrl);
  const safeSupportEmail = escapeHtml(supportEmail);

  const subject = "Your Novera Bank password has been changed";

  const text = [
    `Hello ${firstName},`,
    "",
    "Your Novera Bank password has been changed successfully.",
    `Changed at: ${formatDate(changedAt)} UTC`,
    "",
    "For your protection, other active sessions may have been signed out.",
    "",
    "If you did not make this change, contact support immediately.",
    "",
    `Support: ${supportEmail}`,
    "",
    "Novera Bank",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:0;background:#f5f7fb;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">
      Your Novera Bank password has been changed.
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;background:#f5f7fb">
      <tbody>
        <tr>
          <td align="center" style="padding:32px 16px">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;max-width:620px;background:#ffffff;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;box-shadow:0 18px 50px rgba(15,23,42,.08)">
              <tbody>
                <tr>
                  <td style="padding:28px;background:linear-gradient(135deg,#6d28d9,#4f46e5,#2563eb);color:#ffffff">
                    <div style="font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">
                      Novera Bank
                    </div>
                    <h1 style="margin:12px 0 0;font-size:26px;line-height:1.25">
                      Password changed
                    </h1>
                  </td>
                </tr>

                <tr>
                  <td style="padding:30px 28px">
                    <p style="margin:0 0 16px;font-size:15px;line-height:24px">
                      Hello ${safeFirstName},
                    </p>

                    <p style="margin:0;font-size:15px;line-height:24px;color:#475569">
                      Your Novera Bank password has been changed successfully.
                    </p>

                    <div style="margin-top:24px;padding:18px;border:1px solid #e2e8f0;border-radius:16px;background:#f8fafc">
                      <div style="font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#64748b">
                        Changed at
                      </div>
                      <div style="margin-top:6px;font-size:15px;font-weight:700;color:#0f172a">
                        ${safeChangedAt} UTC
                      </div>
                    </div>

                    <p style="margin:22px 0 0;font-size:14px;line-height:22px;color:#64748b">
                      For your protection, other active sessions may have been signed out.
                    </p>

                    <div style="margin-top:20px;padding:16px;border-radius:14px;background:#fef2f2;border:1px solid #fecaca">
                      <p style="margin:0;font-size:13px;line-height:21px;color:#991b1b">
                        If you did not change your password, contact support immediately and secure your account.
                      </p>
                    </div>

                    <div style="margin-top:24px">
                      <a href="${safeSupportUrl}" style="display:inline-block;padding:14px 20px;border-radius:14px;background:#4f46e5;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700">
                        Secure my account
                      </a>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="padding:22px 28px;border-top:1px solid #e2e8f0;background:#f8fafc;text-align:center">
                    <p style="margin:0;font-size:12px;line-height:19px;color:#64748b">
                      Support:
                      <a href="mailto:${safeSupportEmail}" style="color:#4f46e5;text-decoration:none;font-weight:700">
                        ${safeSupportEmail}
                      </a>
                    </p>
                    <p style="margin:8px 0 0;font-size:11px;line-height:18px;color:#94a3b8">
                      This is an automated security notification from Novera Bank.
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

  return {
    subject,
    html,
    text,
  };
}

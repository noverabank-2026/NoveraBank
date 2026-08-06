export type ProfileEmailVerificationTemplateInput = {
  firstName: string;
  verificationCode: string;
  expiresInMinutes?: number;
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

export function profileEmailVerificationTemplate({
  firstName,
  verificationCode,
  expiresInMinutes = 10,
  supportEmail = "support@my-novera.com",
}: ProfileEmailVerificationTemplateInput): MailTemplate {
  const safeFirstName = escapeHtml(firstName);
  const safeCode = escapeHtml(verificationCode);
  const safeSupportEmail = escapeHtml(supportEmail);

  const subject = "Verify your new email address";

  const text = [
    `Hello ${firstName},`,
    "",
    "Use the verification code below to confirm your new email address:",
    verificationCode,
    "",
    `This code expires in ${expiresInMinutes} minutes.`,
    "",
    "If you did not request this change, secure your account immediately and contact support.",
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
      Verify your new Novera Bank email address.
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
                      Verify your new email
                    </h1>
                  </td>
                </tr>

                <tr>
                  <td style="padding:30px 28px">
                    <p style="margin:0 0 16px;font-size:15px;line-height:24px">
                      Hello ${safeFirstName},
                    </p>

                    <p style="margin:0;font-size:15px;line-height:24px;color:#475569">
                      Use the verification code below to confirm your new email address.
                    </p>

                    <div style="margin:26px 0;padding:20px;border:1px solid #ddd6fe;border-radius:16px;background:#f5f3ff;text-align:center">
                      <div style="font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#6d28d9">
                        Verification code
                      </div>
                      <div style="margin-top:10px;font-size:32px;line-height:40px;font-weight:800;letter-spacing:.18em;color:#4f46e5">
                        ${safeCode}
                      </div>
                    </div>

                    <p style="margin:0;font-size:14px;line-height:22px;color:#64748b">
                      This code expires in ${expiresInMinutes} minutes. Never share this code with anyone.
                    </p>

                    <div style="margin-top:24px;padding:16px;border-radius:14px;background:#fff7ed;border:1px solid #fed7aa">
                      <p style="margin:0;font-size:13px;line-height:21px;color:#9a3412">
                        If you did not request this change, secure your account immediately and contact Novera Bank support.
                      </p>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="padding:22px 28px;border-top:1px solid #e2e8f0;background:#f8fafc;text-align:center">
                    <p style="margin:0;font-size:12px;line-height:19px;color:#64748b">
                      Need help? Contact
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

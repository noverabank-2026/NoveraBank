import { Resend } from "resend";

function getResend(): Resend {
  const apiKey =
    process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY is required to send loan emails.",
    );
  }

  return new Resend(apiKey);
}

function getFromAddress(): string {
  return (
    process.env.MAIL_FROM_LOANS?.trim() ||
    process.env.MAIL_FROM_NOTIFICATIONS?.trim() ||
    "Novera Bank <noreply@my-novera.com>"
  );
}

export type LoanRejectedEmailInput = {
  customerEmail: string;
  customerName: string;
  applicationPublicId: string;
  rejectionReason?: string | null;
};

export function buildLoanRejectedEmail(
  input: LoanRejectedEmailInput,
) {
  const subject =
    "Update on your Novera loan application";

  const reason =
    input.rejectionReason?.trim() || null;

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f6f7fb;padding:32px;color:#111827">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px">
        <h1 style="margin:0 0 16px;font-size:24px">Loan application update</h1>
        <p>Hello ${input.customerName},</p>
        <p>After reviewing your application, we are unable to approve it at this time.</p>
        <div style="margin:24px 0;padding:20px;border-radius:16px;background:#fff7ed">
          <p><strong>Application reference:</strong> ${input.applicationPublicId}</p>
          ${reason ? `<p><strong>Information:</strong> ${reason}</p>` : ""}
        </div>
        <p>You can contact Novera support if you need assistance regarding this decision.</p>
        <p style="margin-top:28px">Novera Bank</p>
      </div>
    </div>
  `;

  const text = [
    `Hello ${input.customerName},`,
    "",
    "After reviewing your application, we are unable to approve it at this time.",
    `Application reference: ${input.applicationPublicId}`,
    ...(reason ? [`Information: ${reason}`] : []),
    "",
    "You can contact Novera support if you need assistance.",
    "",
    "Novera Bank",
  ].join("\n");

  return {
    subject,
    html,
    text,
  };
}

export async function sendLoanRejectedEmail(
  input: LoanRejectedEmailInput,
) {
  const content =
    buildLoanRejectedEmail(input);

  return getResend().emails.send({
    from: getFromAddress(),
    to: input.customerEmail,
    subject: content.subject,
    html: content.html,
    text: content.text,
  });
}

import { Resend } from "resend";

const SUPPORT_EMAIL =
  process.env.LOAN_SUPPORT_EMAIL?.trim() ||
  "support@my-novera.com";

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

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export type LoanApplicationEmailInput = {
  customerEmail: string;
  customerName: string;
  applicationPublicId: string;
  loanTypeLabel: string;
  requestedAmount: number;
  currency: string;
  requestedTermMonths: number;
  submittedAt: Date;
};

export function buildLoanApplicationCustomerEmail(
  input: LoanApplicationEmailInput,
) {
  const subject =
    "Your Novera loan application is under review";

  const amount = formatMoney(
    input.requestedAmount,
    input.currency,
  );

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f6f7fb;padding:32px;color:#111827">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px">
        <h1 style="margin:0 0 16px;font-size:24px">Loan application received</h1>
        <p>Hello ${escapeHtml(input.customerName)},</p>
        <p>Your Novera loan application has been submitted successfully and is now under review.</p>
        <div style="margin:24px 0;padding:20px;border-radius:16px;background:#f4f0ff">
          <p><strong>Application reference:</strong> ${escapeHtml(input.applicationPublicId)}</p>
          <p><strong>Loan type:</strong> ${escapeHtml(input.loanTypeLabel)}</p>
          <p><strong>Requested amount:</strong> ${escapeHtml(amount)}</p>
          <p><strong>Requested term:</strong> ${input.requestedTermMonths} months</p>
          <p><strong>Status:</strong> Under Review</p>
        </div>
        <p>We will notify you when the application status changes or when additional information is required.</p>
        <p style="margin-top:28px">Novera Bank</p>
      </div>
    </div>
  `;

  const text = [
    `Hello ${input.customerName},`,
    "",
    "Your Novera loan application has been submitted successfully and is now under review.",
    `Application reference: ${input.applicationPublicId}`,
    `Loan type: ${input.loanTypeLabel}`,
    `Requested amount: ${amount}`,
    `Requested term: ${input.requestedTermMonths} months`,
    "Status: Under Review",
    "",
    "We will notify you when the application status changes.",
    "",
    "Novera Bank",
  ].join("\n");

  return {
    subject,
    html,
    text,
  };
}

export function buildLoanApplicationSupportEmail(
  input: LoanApplicationEmailInput,
) {
  const subject =
    `New loan application — ${input.applicationPublicId}`;

  const amount = formatMoney(
    input.requestedAmount,
    input.currency,
  );

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f6f7fb;padding:32px;color:#111827">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px">
        <h1 style="margin:0 0 16px;font-size:24px">New loan application</h1>
        <div style="margin:24px 0;padding:20px;border-radius:16px;background:#f4f0ff">
          <p><strong>Customer:</strong> ${escapeHtml(input.customerName)}</p>
          <p><strong>Customer email:</strong> ${escapeHtml(input.customerEmail)}</p>
          <p><strong>Application reference:</strong> ${escapeHtml(input.applicationPublicId)}</p>
          <p><strong>Loan type:</strong> ${escapeHtml(input.loanTypeLabel)}</p>
          <p><strong>Requested amount:</strong> ${escapeHtml(amount)}</p>
          <p><strong>Requested term:</strong> ${input.requestedTermMonths} months</p>
          <p><strong>Submitted at:</strong> ${escapeHtml(input.submittedAt.toISOString())}</p>
        </div>
      </div>
    </div>
  `;

  const text = [
    "New loan application",
    `Customer: ${input.customerName}`,
    `Customer email: ${input.customerEmail}`,
    `Application reference: ${input.applicationPublicId}`,
    `Loan type: ${input.loanTypeLabel}`,
    `Requested amount: ${amount}`,
    `Requested term: ${input.requestedTermMonths} months`,
    `Submitted at: ${input.submittedAt.toISOString()}`,
  ].join("\n");

  return {
    subject,
    html,
    text,
  };
}

export async function sendLoanApplicationEmails(
  input: LoanApplicationEmailInput,
) {
  const resend = getResend();
  const from = getFromAddress();

  const customerEmail =
    buildLoanApplicationCustomerEmail(input);

  const supportEmail =
    buildLoanApplicationSupportEmail(input);

  const [customerResult, supportResult] =
    await Promise.all([
      resend.emails.send({
        from,
        to: input.customerEmail,
        subject: customerEmail.subject,
        html: customerEmail.html,
        text: customerEmail.text,
      }),
      resend.emails.send({
        from,
        to: SUPPORT_EMAIL,
        replyTo: input.customerEmail,
        subject: supportEmail.subject,
        html: supportEmail.html,
        text: supportEmail.text,
      }),
    ]);

  return {
    customerResult,
    supportResult,
  };
}

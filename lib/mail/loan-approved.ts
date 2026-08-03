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

export type LoanApprovedEmailInput = {
  customerEmail: string;
  customerName: string;
  applicationPublicId: string;
  approvedAmount: number;
  currency: string;
  approvedInterestRate: number;
  approvedTermMonths: number;
  loanNumber?: string | null;
};

export function buildLoanApprovedEmail(
  input: LoanApprovedEmailInput,
) {
  const subject =
    "Your Novera loan application has been approved";

  const amount = formatMoney(
    input.approvedAmount,
    input.currency,
  );

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f6f7fb;padding:32px;color:#111827">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px">
        <h1 style="margin:0 0 16px;font-size:24px">Loan application approved</h1>
        <p>Hello ${input.customerName},</p>
        <p>Your Novera loan application has been approved.</p>
        <div style="margin:24px 0;padding:20px;border-radius:16px;background:#ecfdf5">
          <p><strong>Application reference:</strong> ${input.applicationPublicId}</p>
          ${input.loanNumber ? `<p><strong>Loan number:</strong> ${input.loanNumber}</p>` : ""}
          <p><strong>Approved amount:</strong> ${amount}</p>
          <p><strong>Interest rate:</strong> ${input.approvedInterestRate.toFixed(2)}%</p>
          <p><strong>Term:</strong> ${input.approvedTermMonths} months</p>
        </div>
        <p>Open Novera to review the complete loan details and the next steps.</p>
        <p style="margin-top:28px">Novera Bank</p>
      </div>
    </div>
  `;

  const text = [
    `Hello ${input.customerName},`,
    "",
    "Your Novera loan application has been approved.",
    `Application reference: ${input.applicationPublicId}`,
    ...(input.loanNumber
      ? [`Loan number: ${input.loanNumber}`]
      : []),
    `Approved amount: ${amount}`,
    `Interest rate: ${input.approvedInterestRate.toFixed(2)}%`,
    `Term: ${input.approvedTermMonths} months`,
    "",
    "Open Novera to review the complete loan details and next steps.",
    "",
    "Novera Bank",
  ].join("\n");

  return {
    subject,
    html,
    text,
  };
}

export async function sendLoanApprovedEmail(
  input: LoanApprovedEmailInput,
) {
  const content =
    buildLoanApprovedEmail(input);

  return getResend().emails.send({
    from: getFromAddress(),
    to: input.customerEmail,
    subject: content.subject,
    html: content.html,
    text: content.text,
  });
}

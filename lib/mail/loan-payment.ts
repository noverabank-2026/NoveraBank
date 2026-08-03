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

export type LoanPaymentEmailInput = {
  customerEmail: string;
  customerName: string;
  loanNumber: string;
  paymentAmount: number;
  currency: string;
  paidAt: Date;
  transactionReference?: string | null;
};

export function buildLoanPaymentEmail(
  input: LoanPaymentEmailInput,
) {
  const subject =
    "Your Novera loan payment was received";

  const amount = formatMoney(
    input.paymentAmount,
    input.currency,
  );

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f6f7fb;padding:32px;color:#111827">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px">
        <h1 style="margin:0 0 16px;font-size:24px">Payment received</h1>
        <p>Hello ${input.customerName},</p>
        <p>We have received your loan payment successfully.</p>
        <div style="margin:24px 0;padding:20px;border-radius:16px;background:#ecfdf5">
          <p><strong>Loan number:</strong> ${input.loanNumber}</p>
          <p><strong>Amount:</strong> ${amount}</p>
          <p><strong>Paid at:</strong> ${input.paidAt.toISOString()}</p>
          ${input.transactionReference ? `<p><strong>Transaction reference:</strong> ${input.transactionReference}</p>` : ""}
        </div>
        <p>Your loan balance and repayment history will be updated in Novera.</p>
        <p style="margin-top:28px">Novera Bank</p>
      </div>
    </div>
  `;

  const text = [
    `Hello ${input.customerName},`,
    "",
    "We have received your loan payment successfully.",
    `Loan number: ${input.loanNumber}`,
    `Amount: ${amount}`,
    `Paid at: ${input.paidAt.toISOString()}`,
    ...(input.transactionReference
      ? [
          `Transaction reference: ${input.transactionReference}`,
        ]
      : []),
    "",
    "Your loan balance and repayment history will be updated in Novera.",
    "",
    "Novera Bank",
  ].join("\n");

  return {
    subject,
    html,
    text,
  };
}

export async function sendLoanPaymentEmail(
  input: LoanPaymentEmailInput,
) {
  const content =
    buildLoanPaymentEmail(input);

  return getResend().emails.send({
    from: getFromAddress(),
    to: input.customerEmail,
    subject: content.subject,
    html: content.html,
    text: content.text,
  });
}

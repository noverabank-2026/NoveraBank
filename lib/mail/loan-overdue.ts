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

export type LoanOverdueEmailInput = {
  customerEmail: string;
  customerName: string;
  loanNumber: string;
  overdueAmount: number;
  currency: string;
  dueDate: Date;
  installmentNumber?: number | null;
};

export function buildLoanOverdueEmail(
  input: LoanOverdueEmailInput,
) {
  const subject =
    "Action required: your Novera loan payment is overdue";

  const amount = formatMoney(
    input.overdueAmount,
    input.currency,
  );

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f6f7fb;padding:32px;color:#111827">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px">
        <h1 style="margin:0 0 16px;font-size:24px">Loan payment overdue</h1>
        <p>Hello ${input.customerName},</p>
        <p>A scheduled loan payment has not been received by its due date.</p>
        <div style="margin:24px 0;padding:20px;border-radius:16px;background:#fef2f2">
          <p><strong>Loan number:</strong> ${input.loanNumber}</p>
          ${input.installmentNumber ? `<p><strong>Installment:</strong> ${input.installmentNumber}</p>` : ""}
          <p><strong>Overdue amount:</strong> ${amount}</p>
          <p><strong>Original due date:</strong> ${input.dueDate.toISOString()}</p>
        </div>
        <p>Please open Novera to review the payment details or contact support if you need assistance.</p>
        <p style="margin-top:28px">Novera Bank</p>
      </div>
    </div>
  `;

  const text = [
    `Hello ${input.customerName},`,
    "",
    "A scheduled loan payment has not been received by its due date.",
    `Loan number: ${input.loanNumber}`,
    ...(input.installmentNumber
      ? [`Installment: ${input.installmentNumber}`]
      : []),
    `Overdue amount: ${amount}`,
    `Original due date: ${input.dueDate.toISOString()}`,
    "",
    "Please open Novera to review the payment details or contact support.",
    "",
    "Novera Bank",
  ].join("\n");

  return {
    subject,
    html,
    text,
  };
}

export async function sendLoanOverdueEmail(
  input: LoanOverdueEmailInput,
) {
  const content =
    buildLoanOverdueEmail(input);

  return getResend().emails.send({
    from: getFromAddress(),
    to: input.customerEmail,
    subject: content.subject,
    html: content.html,
    text: content.text,
  });
}

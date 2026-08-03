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

export type LoanPaymentReminderEmailInput = {
  customerEmail: string;
  customerName: string;
  loanNumber: string;
  amountDue: number;
  currency: string;
  dueDate: Date;
  installmentNumber?: number | null;
};

export function buildLoanPaymentReminderEmail(
  input: LoanPaymentReminderEmailInput,
) {
  const subject =
    "Reminder: your Novera loan payment is due soon";

  const amount = formatMoney(
    input.amountDue,
    input.currency,
  );

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f6f7fb;padding:32px;color:#111827">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px">
        <h1 style="margin:0 0 16px;font-size:24px">Upcoming loan payment</h1>
        <p>Hello ${input.customerName},</p>
        <p>This is a reminder that your next loan payment is due soon.</p>
        <div style="margin:24px 0;padding:20px;border-radius:16px;background:#f4f0ff">
          <p><strong>Loan number:</strong> ${input.loanNumber}</p>
          ${input.installmentNumber ? `<p><strong>Installment:</strong> ${input.installmentNumber}</p>` : ""}
          <p><strong>Amount due:</strong> ${amount}</p>
          <p><strong>Due date:</strong> ${input.dueDate.toISOString()}</p>
        </div>
        <p>Open Novera to review or make your payment securely.</p>
        <p style="margin-top:28px">Novera Bank</p>
      </div>
    </div>
  `;

  const text = [
    `Hello ${input.customerName},`,
    "",
    "This is a reminder that your next loan payment is due soon.",
    `Loan number: ${input.loanNumber}`,
    ...(input.installmentNumber
      ? [`Installment: ${input.installmentNumber}`]
      : []),
    `Amount due: ${amount}`,
    `Due date: ${input.dueDate.toISOString()}`,
    "",
    "Open Novera to review or make your payment securely.",
    "",
    "Novera Bank",
  ].join("\n");

  return {
    subject,
    html,
    text,
  };
}

export async function sendLoanPaymentReminderEmail(
  input: LoanPaymentReminderEmailInput,
) {
  const content =
    buildLoanPaymentReminderEmail(input);

  return getResend().emails.send({
    from: getFromAddress(),
    to: input.customerEmail,
    subject: content.subject,
    html: content.html,
    text: content.text,
  });
}

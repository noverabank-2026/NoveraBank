import {
  NotificationChannel,
  NotificationStatus,
  NotificationType,
  Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type LoanNotificationKind =
  | "APPROVED"
  | "FUNDED"
  | "REJECTED"
  | "INFORMATION_REQUIRED";

export type SendLoanNotificationInput = {
  userId: string;
  kind: LoanNotificationKind;
  loanReference: string;
  applicationId: string;
  message?: string | null;
  amount?: string | null;
  currency?: string | null;
  transactionReference?: string | null;
  customerEmail?: string | null;
  customerFirstName?: string | null;
  annualInterestRate?: string | null;
  termMonths?: number | null;
  monthlyPayment?: string | null;
  destinationIban?: string | null;
  fundedAt?: string | null;
  requestedItems?: string[];
  responseDeadline?: string | null;
};

export type SendLoanNotificationResult = {
  notificationId: string;
  email: {
    attempted: boolean;
    success: boolean;
    id?: string;
    error?: string;
  };
};

type MailConfiguration = {
  apiKey: string;
  from: string;
  replyTo: string | null;
  appUrl: string;
  supportEmail: string;
};

type LoanMailData = {
  email: string;
  firstName: string;
  approvedAmount: string;
  fundedAmount: string;
  currency: string;
  annualInterestRate: string;
  termMonths: number;
  monthlyPayment: string;
  destinationIban: string;
  fundedAt: string;
};

const notificationCopy: Record<
  LoanNotificationKind,
  {
    title: string;
    body: (input: SendLoanNotificationInput) => string;
  }
> = {
  APPROVED: {
    title: "Loan approved",
    body: (input) =>
      `Your loan application ${input.loanReference} has been approved.`,
  },
  FUNDED: {
    title: "Loan funded",
    body: (input) =>
      `Your loan ${input.loanReference} has been funded${
        input.amount && input.currency
          ? ` with ${input.amount} ${input.currency}`
          : ""
      }.`,
  },
  REJECTED: {
    title: "Loan application update",
    body: (input) =>
      input.message ||
      `Your loan application ${input.loanReference} was not approved.`,
  },
  INFORMATION_REQUIRED: {
    title: "Additional information required",
    body: (input) =>
      input.message ||
      `Additional information is required for loan application ${input.loanReference}.`,
  },
};

function getMailConfiguration(): MailConfiguration {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const supportEmail =
    process.env.MAIL_REPLY_TO_SUPPORT?.trim() ||
    "support@my-novera.com";

  const from =
    process.env.MAIL_FROM_LOANS?.trim() ||
    "Novera Bank <loans@my-novera.com>";

  const appUrl = (
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://my-novera.com"
  ).replace(/\/+$/, "");

  return {
    apiKey,
    from,
    replyTo: supportEmail || null,
    appUrl,
    supportEmail,
  };
}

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

function toDisplayDate(
  value: Date | string | null | undefined,
): string {
  const date = value ? new Date(value) : new Date();

  if (Number.isNaN(date.getTime())) {
    return String(value ?? "");
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

function calculateMonthlyPayment({
  principal,
  annualInterestRate,
  termMonths,
}: {
  principal: string;
  annualInterestRate: string;
  termMonths: number;
}): string {
  const principalNumber = Number(principal);
  const annualRateNumber = Number(annualInterestRate);

  if (
    !Number.isFinite(principalNumber) ||
    principalNumber <= 0 ||
    !Number.isFinite(annualRateNumber) ||
    annualRateNumber < 0 ||
    !Number.isInteger(termMonths) ||
    termMonths <= 0
  ) {
    return "0.00";
  }

  const monthlyRate = annualRateNumber / 100 / 12;

  const payment =
    monthlyRate === 0
      ? principalNumber / termMonths
      : (principalNumber *
          monthlyRate *
          Math.pow(1 + monthlyRate, termMonths)) /
        (Math.pow(1 + monthlyRate, termMonths) - 1);

  return payment.toFixed(2);
}

async function resolveLoanMailData(
  input: SendLoanNotificationInput,
): Promise<LoanMailData> {
  const application =
    await prisma.loanApplication.findUnique({
      where: {
        id: input.applicationId,
      },
      select: {
        requestedAmount: true,
        approvedAmount: true,
        currency: true,
        approvedInterestRate: true,
        approvedTermMonths: true,
        requestedTermMonths: true,
        approvedAt: true,
        user: {
          select: {
            email: true,
            firstName: true,
          },
        },
        loan: {
          select: {
            installmentAmount: true,
            disbursedAt: true,
            disbursementAccount: {
              select: {
                iban: true,
              },
            },
          },
        },
      },
    });

  const email =
    input.customerEmail?.trim() ||
    application?.user.email?.trim() ||
    "";

  const firstName =
    input.customerFirstName?.trim() ||
    application?.user.firstName?.trim() ||
    "Customer";

  const approvedAmount =
    input.amount?.trim() ||
    application?.approvedAmount?.toString() ||
    application?.requestedAmount?.toString() ||
    "0.00";

  const fundedAmount =
    input.amount?.trim() ||
    application?.approvedAmount?.toString() ||
    "0.00";

  const currency =
    input.currency?.trim() ||
    application?.currency ||
    "EUR";

  const annualInterestRate =
    input.annualInterestRate?.trim() ||
    application?.approvedInterestRate?.toString() ||
    "0";

  const termMonths =
    input.termMonths ??
    application?.approvedTermMonths ??
    application?.requestedTermMonths ??
    1;

  const monthlyPayment =
    input.monthlyPayment?.trim() ||
    application?.loan?.installmentAmount?.toString() ||
    calculateMonthlyPayment({
      principal: approvedAmount,
      annualInterestRate,
      termMonths,
    });

  const destinationIban =
    input.destinationIban?.trim() ||
    application?.loan?.disbursementAccount?.iban ||
    "Novera account";

  const fundedAt = toDisplayDate(
    input.fundedAt ||
      application?.loan?.disbursedAt ||
      application?.approvedAt,
  );

  return {
    email,
    firstName,
    approvedAmount,
    fundedAmount,
    currency,
    annualInterestRate,
    termMonths,
    monthlyPayment,
    destinationIban,
    fundedAt,
  };
}

function renderDetails(
  items: Array<{
    label: string;
    value: string;
    highlight?: boolean;
  }>,
): string {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
      style="width:100%;margin-top:24px;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden">
      <tbody>
        ${items
          .map(
            (item, index) => `
              <tr>
                <td style="padding:14px 16px;font-size:13px;line-height:20px;color:#64748b;${
                  index === items.length - 1
                    ? ""
                    : "border-bottom:1px solid #e2e8f0;"
                }">
                  ${escapeHtml(item.label)}
                </td>
                <td align="right" style="padding:14px 16px;font-size:14px;line-height:20px;font-weight:800;color:${
                  item.highlight ? "#6d28d9" : "#0f172a"
                };${
                  index === items.length - 1
                    ? ""
                    : "border-bottom:1px solid #e2e8f0;"
                }">
                  ${escapeHtml(item.value)}
                </td>
              </tr>
            `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderEmailLayout({
  previewText,
  title,
  bodyHtml,
  actionLabel,
  actionUrl,
  supportEmail,
}: {
  previewText: string;
  title: string;
  bodyHtml: string;
  actionLabel?: string;
  actionUrl?: string;
  supportEmail: string;
}): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f8fafc;color:#0f172a;font-family:Arial,Helvetica,sans-serif">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">
      ${escapeHtml(previewText)}
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
      style="width:100%;background:#f8fafc">
      <tbody>
        <tr>
          <td align="center" style="padding:32px 16px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
              style="width:100%;max-width:620px;background:#ffffff;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;box-shadow:0 18px 50px rgba(15,23,42,.08)">
              <tbody>
                <tr>
                  <td style="padding:28px 28px 30px;color:#ffffff;background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 55%,#2563eb 100%)">
                    <div style="font-size:12px;line-height:18px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">
                      Novera Bank
                    </div>
                    <h1 style="margin:12px 0 0;font-size:28px;line-height:34px;font-weight:800">
                      ${escapeHtml(title)}
                    </h1>
                  </td>
                </tr>

                <tr>
                  <td style="padding:30px 28px 32px">
                    ${bodyHtml}

                    ${
                      actionLabel && actionUrl
                        ? `
                          <div style="margin-top:28px">
                            <a href="${escapeHtml(actionUrl)}"
                              style="display:inline-block;padding:14px 20px;border-radius:14px;background:#6d28d9;color:#ffffff;text-decoration:none;font-size:14px;line-height:20px;font-weight:800">
                              ${escapeHtml(actionLabel)}
                            </a>
                          </div>
                        `
                        : ""
                    }
                  </td>
                </tr>

                <tr>
                  <td style="padding:22px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;text-align:center">
                    <p style="margin:0;font-size:12px;line-height:19px;color:#64748b">
                      This is an automated message from Novera Bank.
                      Never share your password, security code or account credentials.
                    </p>
                    <p style="margin:8px 0 0;font-size:12px;line-height:19px;color:#64748b">
                      Need help?
                      <a href="mailto:${escapeHtml(supportEmail)}"
                        style="color:#4f46e5;text-decoration:none;font-weight:700">
                        ${escapeHtml(supportEmail)}
                      </a>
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
}

function paragraph(
  value: string,
  muted = false,
): string {
  return `
    <p style="margin:0 0 16px;font-size:15px;line-height:24px;color:${
      muted ? "#64748b" : "#0f172a"
    }">
      ${escapeHtml(value)}
    </p>
  `;
}

function buildEmail({
  input,
  data,
  configuration,
}: {
  input: SendLoanNotificationInput;
  data: LoanMailData;
  configuration: MailConfiguration;
}): {
  subject: string;
  html: string;
} {
  if (input.kind === "APPROVED") {
    const subject = "Your loan application has been approved";

    const bodyHtml = [
      paragraph(`Hello ${data.firstName},`),
      paragraph(
        "We are pleased to let you know that your loan application has been approved.",
      ),
      paragraph(
        "Please review the approved terms below. Funding will be completed after all required checks and confirmations are successfully finalized.",
        true,
      ),
      renderDetails([
        {
          label: "Loan reference",
          value: input.loanReference,
        },
        {
          label: "Approved amount",
          value: `${data.approvedAmount} ${data.currency}`,
          highlight: true,
        },
        {
          label: "Annual interest rate",
          value: `${data.annualInterestRate}%`,
        },
        {
          label: "Repayment term",
          value: `${data.termMonths} months`,
        },
        {
          label: "Estimated monthly payment",
          value: `${data.monthlyPayment} ${data.currency}`,
        },
      ]),
    ].join("");

    return {
      subject,
      html: renderEmailLayout({
        previewText:
          "Your Novera Bank loan application has been approved.",
        title: "Your loan has been approved",
        bodyHtml,
        actionLabel: "View loan details",
        actionUrl: `${configuration.appUrl}/loans`,
        supportEmail: configuration.supportEmail,
      }),
    };
  }

  if (input.kind === "FUNDED") {
    const subject = "Your Novera Bank loan has been funded";

    const bodyHtml = [
      paragraph(`Hello ${data.firstName},`),
      paragraph(
        "Your approved loan funds have been credited successfully to your Novera Bank account.",
      ),
      paragraph(
        "The credited amount is now included in your available balance. You can review the transaction and repayment details from your dashboard.",
        true,
      ),
      renderDetails([
        {
          label: "Loan reference",
          value: input.loanReference,
        },
        {
          label: "Amount credited",
          value: `${data.fundedAmount} ${data.currency}`,
          highlight: true,
        },
        {
          label: "Destination IBAN",
          value: data.destinationIban,
        },
        {
          label: "Funding date",
          value: data.fundedAt,
        },
      ]),
    ].join("");

    return {
      subject,
      html: renderEmailLayout({
        previewText:
          "Your approved loan funds have been credited to your Novera account.",
        title: "Your loan has been funded",
        bodyHtml,
        actionLabel: "Open dashboard",
        actionUrl: `${configuration.appUrl}/dashboard`,
        supportEmail: configuration.supportEmail,
      }),
    };
  }

  if (input.kind === "REJECTED") {
    const subject = "Update regarding your loan application";

    const items = [
      {
        label: "Loan reference",
        value: input.loanReference,
      },
      {
        label: "Decision",
        value: "Not approved",
      },
      ...(input.message
        ? [
            {
              label: "Reason",
              value: input.message,
            },
          ]
        : []),
    ];

    const bodyHtml = [
      paragraph(`Hello ${data.firstName},`),
      paragraph(
        "After reviewing your application, we are unable to approve the loan at this time.",
      ),
      paragraph(
        "This decision applies only to the current application and does not affect your Novera Bank account.",
        true,
      ),
      renderDetails(items),
    ].join("");

    return {
      subject,
      html: renderEmailLayout({
        previewText:
          "There is an important update regarding your Novera Bank loan application.",
        title: "Loan application update",
        bodyHtml,
        actionLabel: "Contact support",
        actionUrl: `${configuration.appUrl}/help`,
        supportEmail: configuration.supportEmail,
      }),
    };
  }

  const subject =
    "Additional information is required for your loan application";

  const requestedItems =
    input.requestedItems?.filter(
      (item) => item.trim().length > 0,
    ) ||
    (input.message
      ? [input.message]
      : [
          "Please review your loan application and provide the requested information.",
        ]);

  const requestedItemsHtml = requestedItems
    .map(
      (item) =>
        `<li style="margin-bottom:6px">${escapeHtml(item)}</li>`,
    )
    .join("");

  const bodyHtml = [
    paragraph(`Hello ${data.firstName},`),
    paragraph(
      "We need some additional information before we can continue reviewing your loan application.",
    ),
    ...(input.message
      ? [paragraph(input.message, true)]
      : []),
    `
      <div style="margin-top:24px;padding:18px;border-radius:16px;background:#f8fafc;border:1px solid #e2e8f0">
        <p style="margin:0 0 10px;font-size:14px;line-height:20px;font-weight:800;color:#0f172a">
          Requested information
        </p>
        <ul style="margin:0;padding-left:20px;color:#475569;font-size:14px;line-height:22px">
          ${requestedItemsHtml}
        </ul>
      </div>
    `,
    renderDetails([
      {
        label: "Loan reference",
        value: input.loanReference,
      },
      ...(input.responseDeadline
        ? [
            {
              label: "Response deadline",
              value: input.responseDeadline,
              highlight: true,
            },
          ]
        : []),
    ]),
  ].join("");

  return {
    subject,
    html: renderEmailLayout({
      previewText:
        "Additional information is required to continue reviewing your Novera Bank loan application.",
      title: "Additional information required",
      bodyHtml,
      actionLabel: "Complete your application",
      actionUrl: `${configuration.appUrl}/loans`,
      supportEmail: configuration.supportEmail,
    }),
  };
}

async function sendEmailWithResend({
  to,
  subject,
  html,
  configuration,
}: {
  to: string;
  subject: string;
  html: string;
  configuration: MailConfiguration;
}): Promise<{
  success: boolean;
  id?: string;
  error?: string;
}> {
  try {
    const response = await fetch(
      "https://api.resend.com/emails",
      {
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
          ...(configuration.replyTo
            ? {
                reply_to: configuration.replyTo,
              }
            : {}),
        }),
        cache: "no-store",
      },
    );

    const payload = (await response
      .json()
      .catch(() => null)) as
      | {
          id?: string;
          message?: string;
        }
      | null;

    if (!response.ok) {
      const errorMessage =
        payload?.message ||
        `Resend rejected the email with status ${response.status}.`;

      console.error(
        "[LOAN_EMAIL_RESEND_ERROR]",
        {
          status: response.status,
          payload,
          to,
          subject,
        },
      );

      return {
        success: false,
        error: errorMessage,
      };
    }

    return {
      success: true,
      id: payload?.id,
    };
  } catch (error) {
    console.error(
      "[LOAN_EMAIL_UNEXPECTED_ERROR]",
      error,
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "The loan email could not be sent.",
    };
  }
}

export async function sendLoanNotification(
  input: SendLoanNotificationInput,
  transaction?: Prisma.TransactionClient,
): Promise<SendLoanNotificationResult> {
  const client = transaction ?? prisma;
  const copy = notificationCopy[input.kind];

  const notification =
    await client.notification.create({
      data: {
        userId: input.userId,
        type: NotificationType.LOAN,
        channel: NotificationChannel.IN_APP,
        status: NotificationStatus.DELIVERED,
        title: copy.title,
        body: copy.body(input),
        deliveredAt: new Date(),
        data: {
          kind: input.kind,
          loanReference:
            input.loanReference,
          applicationId:
            input.applicationId,
          amount: input.amount,
          currency: input.currency,
          transactionReference:
            input.transactionReference,
        },
      },
    });

  try {
    const configuration =
      getMailConfiguration();

    const data =
      await resolveLoanMailData(input);

    if (!data.email) {
      const error =
        "The customer email address could not be resolved.";

      console.error(
        "[LOAN_EMAIL_RECIPIENT_MISSING]",
        {
          userId: input.userId,
          applicationId:
            input.applicationId,
        },
      );

      return {
        notificationId:
          notification.id,
        email: {
          attempted: false,
          success: false,
          error,
        },
      };
    }

    const email = buildEmail({
      input,
      data,
      configuration,
    });

    const result =
      await sendEmailWithResend({
        to: data.email,
        subject: email.subject,
        html: email.html,
        configuration,
      });

    return {
      notificationId:
        notification.id,
      email: {
        attempted: true,
        ...result,
      },
    };
  } catch (error) {
    console.error(
      "[LOAN_EMAIL_CONFIGURATION_ERROR]",
      error,
    );

    return {
      notificationId:
        notification.id,
      email: {
        attempted: false,
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "The loan email could not be prepared.",
      },
    };
  }
}
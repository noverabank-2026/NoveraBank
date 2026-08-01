import {
  renderCardActivatedEmail,
  type CardActivatedEmailInput,
} from "@/lib/mail/templates/card-activated-email";
import {
  renderCardLockedEmail,
  type CardLockedEmailInput,
} from "@/lib/mail/templates/card-locked-email";
import {
  renderCardUnlockedEmail,
  type CardUnlockedEmailInput,
} from "@/lib/mail/templates/card-unlocked-email";
import {
  renderPhysicalCardApprovedEmail,
  type PhysicalCardApprovedEmailInput,
} from "@/lib/mail/templates/physical-card-approved-email";
import {
  renderPhysicalCardDeliveredEmail,
  type PhysicalCardDeliveredEmailInput,
} from "@/lib/mail/templates/physical-card-delivered-email";
import {
  escapeHtml,
  renderPhysicalCardRequestedEmail,
  renderPhysicalCardRequestedEmailText,
  shell,
  type PhysicalCardRequestedEmailInput,
} from "@/lib/mail/templates/physical-card-requested-email";
import {
  renderPhysicalCardShippedEmail,
  type PhysicalCardShippedEmailInput,
} from "@/lib/mail/templates/physical-card-shipped-email";

const RESEND_API_URL =
  "https://api.resend.com/emails";

const DEFAULT_CARD_SENDER =
  "Novera Bank Cards <cards@my-novera.com>";

const DEFAULT_SUPPORT_URL =
  "https://my-novera.com/support";

const EMAIL_REQUEST_TIMEOUT_MS =
  15_000;

export type CardMailDeliveryResult =
  Readonly<{
    success: boolean;
    id?: string;
    error?: string;
    status?: number;
  }>;

type CardMailConfiguration =
  Readonly<{
    apiKey: string;
    from: string;
    replyTo?: string;
    adminEmails: string[];
  }>;

type SendCardEmailInput =
  Readonly<{
    to: string | string[];
    subject: string;
    html: string;
    text?: string;
    replyTo?: string;
    tags?: ReadonlyArray<
      Readonly<{
        name: string;
        value: string;
      }>
    >;
  }>;

type ResendSuccessResponse =
  Readonly<{
    id?: string;
  }>;

type ResendErrorResponse =
  Readonly<{
    message?: string;
    name?: string;
    statusCode?: number;
  }>;

export type PhysicalCardRequestedNotificationInput =
  Readonly<{
    customer: Readonly<{
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    }>;

    order: Readonly<{
      id: string;
      cardId: string;
      reference: string;
      status: string;
      requestedAt: Date;
      trackingUrl: string;
    }>;

    card: Readonly<{
      name: string;
      network: string;
      cardholderName: string;
      maskedNumber: string;
    }>;

    account: Readonly<{
      id: string;
      displayName: string;
      iban: string | null;
      currency: string;
    }>;

    delivery: Readonly<{
      address: string;
      phone: string;
      shippingMethodId: string;
      shippingMethodName: string;
      estimatedDelivery: string;
      formattedTotal: string;
    }>;

    supportUrl?: string;
  }>;

export type PhysicalCardRequestedNotificationResult =
  Readonly<{
    customer: CardMailDeliveryResult;
    administrators: CardMailDeliveryResult[];
  }>;

function normalizeText(
  value: string | null | undefined,
): string {
  return (
    value
      ?.trim()
      .replace(/\s+/g, " ") ??
    ""
  );
}

function isValidEmail(
  value: string,
): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value.trim(),
  );
}

function normalizeEmail(
  value: string,
): string {
  return value
    .trim()
    .toLowerCase();
}

function normalizeRecipientList(
  value: string | string[],
): string[] {
  const rawValues =
    Array.isArray(value)
      ? value
      : value.split(/[;,]/);

  return Array.from(
    new Set(
      rawValues
        .map(normalizeEmail)
        .filter(isValidEmail),
    ),
  );
}

function getAdminEmails(): string[] {
  const configuredEmails = [
    process.env
      .NOVERA_ADMIN_EMAIL,
    process.env
      .NOVERA_CARDS_ADMIN_EMAIL,
    process.env
      .MAIL_TO_CARDS_ADMIN,
  ]
    .filter(
      (
        value,
      ): value is string =>
        Boolean(
          value?.trim(),
        ),
    )
    .flatMap((value) =>
      value.split(/[;,]/),
    )
    .map(normalizeEmail)
    .filter(isValidEmail);

  return Array.from(
    new Set(
      configuredEmails,
    ),
  );
}

function getCardMailConfig():
  CardMailConfiguration {
  const apiKey =
    process.env
      .RESEND_API_KEY
      ?.trim();

  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY is not configured.",
    );
  }

  const from =
    process.env
      .MAIL_FROM_CARDS
      ?.trim() ||
    DEFAULT_CARD_SENDER;

  const replyTo =
    process.env
      .MAIL_REPLY_TO_SUPPORT
      ?.trim();

  return {
    apiKey,
    from,
    replyTo:
      replyTo &&
      isValidEmail(
        replyTo,
      )
        ? replyTo
        : undefined,
    adminEmails:
      getAdminEmails(),
  };
}

function getSupportUrl(
  value?: string,
): string {
  const configuredUrl =
    value?.trim() ||
    process.env
      .NEXT_PUBLIC_APP_URL
      ?.trim();

  if (!configuredUrl) {
    return DEFAULT_SUPPORT_URL;
  }

  try {
    const url =
      new URL(
        configuredUrl,
      );

    if (
      url.protocol !==
        "https:" &&
      url.protocol !==
        "http:"
    ) {
      return DEFAULT_SUPPORT_URL;
    }

    if (
      value?.trim()
    ) {
      return url.toString();
    }

    url.pathname =
      "/support";

    url.search = "";
    url.hash = "";

    return url.toString();
  } catch {
    return DEFAULT_SUPPORT_URL;
  }
}

function sanitizeTagValue(
  value: string,
): string {
  return value
    .trim()
    .replace(
      /[^a-zA-Z0-9_-]/g,
      "_",
    )
    .slice(
      0,
      256,
    );
}

async function readResendPayload(
  response: Response,
): Promise<
  | ResendSuccessResponse
  | ResendErrorResponse
  | null
> {
  try {
    return (await response.json()) as
      | ResendSuccessResponse
      | ResendErrorResponse;
  } catch {
    return null;
  }
}

function getResendErrorMessage(
  payload:
    | ResendSuccessResponse
    | ResendErrorResponse
    | null,
): string {
  if (
    payload &&
    "message" in payload &&
    typeof payload.message ===
      "string" &&
    payload.message.trim()
  ) {
    return payload.message;
  }

  return "Card email delivery failed.";
}

async function sendCardEmail({
  to,
  subject,
  html,
  text,
  replyTo,
  tags,
}: SendCardEmailInput): Promise<CardMailDeliveryResult> {
  const recipients =
    normalizeRecipientList(
      to,
    );

  if (
    recipients.length === 0
  ) {
    return {
      success: false,
      error:
        "No valid email recipient was provided.",
    };
  }

  const normalizedSubject =
    normalizeText(
      subject,
    );

  if (!normalizedSubject) {
    return {
      success: false,
      error:
        "The email subject is required.",
    };
  }

  if (!html.trim()) {
    return {
      success: false,
      error:
        "The email HTML content is required.",
    };
  }

  let config:
    CardMailConfiguration;

  try {
    config =
      getCardMailConfig();
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "The card email service is not configured.",
    };
  }

  const controller =
    new AbortController();

  const timeoutId =
    setTimeout(
      () => {
        controller.abort();
      },
      EMAIL_REQUEST_TIMEOUT_MS,
    );

  try {
    const response =
      await fetch(
        RESEND_API_URL,
        {
          method: "POST",
          cache: "no-store",
          signal:
            controller.signal,

          headers: {
            Authorization:
              `Bearer ${config.apiKey}`,

            "Content-Type":
              "application/json",

            Accept:
              "application/json",
          },

          body:
            JSON.stringify({
              from:
                config.from,

              to:
                recipients,

              subject:
                normalizedSubject,

              html,

              ...(text?.trim()
                ? {
                    text:
                      text.trim(),
                  }
                : {}),

              ...(
                replyTo ||
                config.replyTo
                  ? {
                      reply_to:
                        replyTo ||
                        config.replyTo,
                    }
                  : {}
              ),

              ...(tags &&
              tags.length > 0
                ? {
                    tags:
                      tags.map(
                        (
                          tag,
                        ) => ({
                          name:
                            sanitizeTagValue(
                              tag.name,
                            ),

                          value:
                            sanitizeTagValue(
                              tag.value,
                            ),
                        }),
                      ),
                  }
                : {}),
            }),
        },
      );

    const payload =
      await readResendPayload(
        response,
      );

    if (!response.ok) {
      return {
        success: false,
        status:
          response.status,
        error:
          getResendErrorMessage(
            payload,
          ),
      };
    }

    const id =
      payload &&
      "id" in payload &&
      typeof payload.id ===
        "string"
        ? payload.id
        : undefined;

    return {
      success: true,
      id,
      status:
        response.status,
    };
  } catch (error) {
    if (
      error instanceof
        DOMException &&
      error.name ===
        "AbortError"
    ) {
      return {
        success: false,
        error:
          "The card email delivery request timed out.",
      };
    }

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Card email delivery failed.",
    };
  } finally {
    clearTimeout(
      timeoutId,
    );
  }
}

function formatRequestedAt(
  value: Date,
): string {
  return new Intl.DateTimeFormat(
    "en-GB",
    {
      dateStyle:
        "medium",
      timeStyle:
        "short",
      timeZone:
        "UTC",
    },
  ).format(value);
}

function maskIban(
  value: string | null,
): string {
  const normalized =
    value
      ?.replace(
        /\s+/g,
        "",
      )
      .trim() ??
    "";

  if (
    normalized.length <=
    8
  ) {
    return normalized ||
      "Not available";
  }

  return `${normalized.slice(
    0,
    4,
  )} •••• •••• ${normalized.slice(
    -4,
  )}`;
}

function renderAdminDetailRow(
  label: string,
  value: string,
): string {
  return `
    <tr>
      <td
        valign="top"
        style="
          width:40%;
          padding:10px 0;
          border-bottom:1px solid #e2e8f0;
          color:#64748b;
          font-size:13px;
          line-height:1.5;
        "
      >
        ${escapeHtml(
          label,
        )}
      </td>

      <td
        valign="top"
        align="right"
        style="
          padding:10px 0;
          border-bottom:1px solid #e2e8f0;
          color:#0f172a;
          font-size:13px;
          line-height:1.5;
          font-weight:700;
          word-break:break-word;
        "
      >
        ${escapeHtml(
          value ||
            "Not available",
        )}
      </td>
    </tr>
  `;
}

function renderPhysicalCardAdminEmail(
  input: PhysicalCardRequestedNotificationInput,
): string {
  const customerName = [
    input.customer
      .firstName,
    input.customer
      .lastName,
  ]
    .map(normalizeText)
    .filter(Boolean)
    .join(" ");

  const rows = [
    renderAdminDetailRow(
      "Customer",
      customerName ||
        "Customer",
    ),

    renderAdminDetailRow(
      "Customer email",
      input.customer
        .email,
    ),

    renderAdminDetailRow(
      "Customer ID",
      input.customer
        .id,
    ),

    renderAdminDetailRow(
      "Order ID",
      input.order.id,
    ),

    renderAdminDetailRow(
      "Order reference",
      input.order
        .reference,
    ),

    renderAdminDetailRow(
      "Order status",
      input.order.status,
    ),

    renderAdminDetailRow(
      "Card ID",
      input.order.cardId,
    ),

    renderAdminDetailRow(
      "Card product",
      input.card.name,
    ),

    renderAdminDetailRow(
      "Network",
      input.card.network,
    ),

    renderAdminDetailRow(
      "Cardholder name",
      input.card
        .cardholderName,
    ),

    renderAdminDetailRow(
      "Masked card",
      input.card
        .maskedNumber,
    ),

    renderAdminDetailRow(
      "Linked account",
      input.account
        .displayName,
    ),

    renderAdminDetailRow(
      "Account ID",
      input.account.id,
    ),

    renderAdminDetailRow(
      "IBAN",
      maskIban(
        input.account.iban,
      ),
    ),

    renderAdminDetailRow(
      "Delivery address",
      input.delivery
        .address,
    ),

    renderAdminDetailRow(
      "Customer phone",
      input.delivery
        .phone,
    ),

    renderAdminDetailRow(
      "Shipping method",
      input.delivery
        .shippingMethodName,
    ),

    renderAdminDetailRow(
      "Estimated delivery",
      input.delivery
        .estimatedDelivery,
    ),

    renderAdminDetailRow(
      "Total",
      input.delivery
        .formattedTotal,
    ),

    renderAdminDetailRow(
      "Requested at",
      formatRequestedAt(
        input.order
          .requestedAt,
      ),
    ),
  ].join("");

  return shell({
    preheader:
      `New physical card request: ${input.order.reference}`,

    title:
      "New physical card request",

    actionLabel:
      "Open card tracking",

    actionUrl:
      input.order
        .trackingUrl,

    supportUrl:
      getSupportUrl(
        input.supportUrl,
      ),

    body: `
      <p
        style="
          margin:0;
          font-size:15px;
          line-height:1.7;
          color:#475569;
        "
      >
        A customer has submitted a new physical card request.
        Review the request and continue with approval and production processing.
      </p>

      <div
        style="
          margin-top:24px;
          padding:20px;
          border-radius:18px;
          background-color:#f8fafc;
          border:1px solid #e2e8f0;
        "
      >
        <div
          style="
            margin-bottom:8px;
            color:#0f172a;
            font-size:13px;
            line-height:1.4;
            font-weight:800;
          "
        >
          Request details
        </div>

        <table
          role="presentation"
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          style="
            width:100%;
            border-collapse:collapse;
          "
        >
          ${rows}
        </table>
      </div>

      <div
        style="
          margin-top:20px;
          padding:16px;
          border-radius:14px;
          border:1px solid #c4b5fd;
          background-color:#f5f3ff;
        "
      >
        <p
          style="
            margin:0;
            color:#5b21b6;
            font-size:12px;
            line-height:1.65;
          "
        >
          Administrative action may be required. Confirm customer eligibility, delivery information and card production status.
        </p>
      </div>
    `,
  });
}

function renderPhysicalCardAdminEmailText(
  input: PhysicalCardRequestedNotificationInput,
): string {
  const customerName = [
    input.customer
      .firstName,
    input.customer
      .lastName,
  ]
    .map(normalizeText)
    .filter(Boolean)
    .join(" ");

  return [
    "NOVERA BANK",
    "",
    "NEW PHYSICAL CARD REQUEST",
    "",
    `Customer: ${
      customerName ||
      "Customer"
    }`,
    `Customer email: ${
      input.customer.email
    }`,
    `Customer ID: ${
      input.customer.id
    }`,
    "",
    `Order ID: ${
      input.order.id
    }`,
    `Order reference: ${
      input.order.reference
    }`,
    `Order status: ${
      input.order.status
    }`,
    `Card ID: ${
      input.order.cardId
    }`,
    "",
    `Card product: ${
      input.card.name
    }`,
    `Network: ${
      input.card.network
    }`,
    `Cardholder name: ${
      input.card.cardholderName
    }`,
    `Masked card: ${
      input.card.maskedNumber
    }`,
    "",
    `Linked account: ${
      input.account.displayName
    }`,
    `Account ID: ${
      input.account.id
    }`,
    `IBAN: ${maskIban(
      input.account.iban,
    )}`,
    "",
    `Delivery address: ${
      input.delivery.address
    }`,
    `Customer phone: ${
      input.delivery.phone
    }`,
    `Shipping method: ${
      input.delivery
        .shippingMethodName
    }`,
    `Estimated delivery: ${
      input.delivery
        .estimatedDelivery
    }`,
    `Total: ${
      input.delivery
        .formattedTotal
    }`,
    `Requested at: ${formatRequestedAt(
      input.order
        .requestedAt,
    )}`,
    "",
    `Tracking: ${
      input.order
        .trackingUrl
    }`,
  ].join("\n");
}

export function sendPhysicalCardRequestedEmail(
  to: string,
  input: PhysicalCardRequestedEmailInput,
): Promise<CardMailDeliveryResult> {
  return sendCardEmail({
    to,

    subject:
      "Your Novera physical card request was received",

    html:
      renderPhysicalCardRequestedEmail(
        input,
      ),

    text:
      renderPhysicalCardRequestedEmailText(
        input,
      ),

    tags: [
      {
        name:
          "category",
        value:
          "physical_card_requested",
      },
    ],
  });
}

export async function sendPhysicalCardRequestedNotifications(
  input: PhysicalCardRequestedNotificationInput,
): Promise<PhysicalCardRequestedNotificationResult> {
  const supportUrl =
    getSupportUrl(
      input.supportUrl,
    );

  const requestedAt =
    formatRequestedAt(
      input.order
        .requestedAt,
    );

  const customerInput:
    PhysicalCardRequestedEmailInput =
    {
      firstName:
        input.customer
          .firstName,

      cardName:
        input.card.name,

      maskedCardNumber:
        input.card
          .maskedNumber,

      actionUrl:
        input.order
          .trackingUrl,

      supportUrl,

      orderReference:
        input.order
          .reference,

      deliveryAddress:
        input.delivery
          .address,

      shippingMethod:
        input.delivery
          .shippingMethodName,

      estimatedDelivery:
        input.delivery
          .estimatedDelivery,

      formattedTotal:
        input.delivery
          .formattedTotal,

      requestedAt,

      cardNetwork:
        input.card
          .network,

      cardholderName:
        input.card
          .cardholderName,

      orderStatus:
        input.order
          .status,
    };

  const config =
    getCardMailConfig();

  const customerPromise =
    sendPhysicalCardRequestedEmail(
      input.customer.email,
      customerInput,
    );

  const adminPromises =
    config.adminEmails.map(
      (adminEmail) =>
        sendCardEmail({
          to:
            adminEmail,

          subject:
            `New physical card request – ${input.order.reference}`,

          html:
            renderPhysicalCardAdminEmail(
              input,
            ),

          text:
            renderPhysicalCardAdminEmailText(
              input,
            ),

          tags: [
            {
              name:
                "category",
              value:
                "physical_card_admin",
            },
            {
              name:
                "order_reference",
              value:
                input.order
                  .reference,
            },
          ],
        }),
    );

  const [
    customer,
    administrators,
  ] = await Promise.all([
    customerPromise,
    Promise.all(
      adminPromises,
    ),
  ]);

  if (
    !customer.success
  ) {
    console.error(
      "[PHYSICAL_CARD_CUSTOMER_EMAIL_FAILED]",
      {
        orderId:
          input.order.id,
        error:
          customer.error,
        status:
          customer.status,
      },
    );
  }

  administrators.forEach(
    (
      result,
      index,
    ) => {
      if (
        !result.success
      ) {
        console.error(
          "[PHYSICAL_CARD_ADMIN_EMAIL_FAILED]",
          {
            orderId:
              input.order.id,
            adminIndex:
              index,
            error:
              result.error,
            status:
              result.status,
          },
        );
      }
    },
  );

  if (
    config.adminEmails.length ===
    0
  ) {
    console.warn(
      "[PHYSICAL_CARD_ADMIN_EMAIL_SKIPPED]",
      {
        orderId:
          input.order.id,
        reason:
          "No administrator email is configured.",
      },
    );
  }

  return {
    customer,
    administrators,
  };
}

export function sendPhysicalCardApprovedEmail(
  to: string,
  input: PhysicalCardApprovedEmailInput,
): Promise<CardMailDeliveryResult> {
  return sendCardEmail({
    to,
    subject:
      "Your Novera card request was approved",
    html:
      renderPhysicalCardApprovedEmail(
        input,
      ),
    tags: [
      {
        name:
          "category",
        value:
          "physical_card_approved",
      },
    ],
  });
}

export function sendPhysicalCardShippedEmail(
  to: string,
  input: PhysicalCardShippedEmailInput,
): Promise<CardMailDeliveryResult> {
  return sendCardEmail({
    to,
    subject:
      "Your Novera card is on its way",
    html:
      renderPhysicalCardShippedEmail(
        input,
      ),
    tags: [
      {
        name:
          "category",
        value:
          "physical_card_shipped",
      },
    ],
  });
}

export function sendPhysicalCardDeliveredEmail(
  to: string,
  input: PhysicalCardDeliveredEmailInput,
): Promise<CardMailDeliveryResult> {
  return sendCardEmail({
    to,
    subject:
      "Your Novera card has been delivered",
    html:
      renderPhysicalCardDeliveredEmail(
        input,
      ),
    tags: [
      {
        name:
          "category",
        value:
          "physical_card_delivered",
      },
    ],
  });
}

export function sendCardActivatedEmail(
  to: string,
  input: CardActivatedEmailInput,
): Promise<CardMailDeliveryResult> {
  return sendCardEmail({
    to,
    subject:
      "Your Novera card is now active",
    html:
      renderCardActivatedEmail(
        input,
      ),
    tags: [
      {
        name:
          "category",
        value:
          "card_activated",
      },
    ],
  });
}

export function sendCardLockedEmail(
  to: string,
  input: CardLockedEmailInput,
): Promise<CardMailDeliveryResult> {
  return sendCardEmail({
    to,
    subject:
      "Your Novera card was locked",
    html:
      renderCardLockedEmail(
        input,
      ),
    tags: [
      {
        name:
          "category",
        value:
          "card_locked",
      },
    ],
  });
}

export function sendCardUnlockedEmail(
  to: string,
  input: CardUnlockedEmailInput,
): Promise<CardMailDeliveryResult> {
  return sendCardEmail({
    to,
    subject:
      "Your Novera card was unlocked",
    html:
      renderCardUnlockedEmail(
        input,
      ),
    tags: [
      {
        name:
          "category",
        value:
          "card_unlocked",
      },
    ],
  });
}
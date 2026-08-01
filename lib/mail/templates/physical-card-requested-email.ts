type BaseInput = Readonly<{
  firstName: string;
  cardName: string;
  maskedCardNumber: string;
  actionUrl: string;
  supportUrl?: string;
}>;

type EmailShellInput = Readonly<{
  preheader: string;
  title: string;
  body: string;
  actionLabel: string;
  actionUrl: string;
  supportUrl?: string;
}>;

export type PhysicalCardRequestedEmailInput =
  BaseInput &
    Readonly<{
      orderReference: string;
      deliveryAddress: string;
      shippingMethod: string;
      estimatedDelivery: string;
      formattedTotal: string;
      requestedAt: string;

      cardNetwork?: string | null;
      cardholderName?: string | null;
      orderStatus?: string | null;
    }>;

const DEFAULT_SUPPORT_URL =
  "https://my-novera.com/support";

const DEFAULT_ACTION_URL =
  "https://my-novera.com/cards";

function normalizeText(
  value: string | null | undefined,
): string {
  return value
    ?.trim()
    .replace(/\s+/g, " ") ?? "";
}

function normalizeMultilineText(
  value: string | null | undefined,
): string {
  return value?.trim() ?? "";
}

function normalizeUrl(
  value: string | null | undefined,
  fallback: string,
): string {
  const normalized =
    value?.trim() ?? "";

  if (!normalized) {
    return fallback;
  }

  try {
    const url =
      new URL(normalized);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return fallback;
    }

    return url.toString();
  } catch {
    return fallback;
  }
}

export function escapeHtml(
  value: string,
): string {
  return value.replace(
    /[&<>"']/g,
    (character) => {
      const entities: Record<
        string,
        string
      > = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      };

      return (
        entities[character] ??
        character
      );
    },
  );
}

function escapeHtmlWithLineBreaks(
  value: string,
): string {
  return escapeHtml(value).replace(
    /\r?\n/g,
    "<br>",
  );
}

function renderDetailRow(
  label: string,
  value: string,
): string {
  const safeLabel =
    escapeHtml(label);

  const safeValue =
    escapeHtmlWithLineBreaks(
      value || "Not available",
    );

  return `
    <tr>
      <td
        valign="top"
        style="
          padding:10px 0;
          border-bottom:1px solid #e2e8f0;
          font-size:13px;
          line-height:1.55;
          color:#64748b;
          width:42%;
        "
      >
        ${safeLabel}
      </td>

      <td
        valign="top"
        align="right"
        style="
          padding:10px 0;
          border-bottom:1px solid #e2e8f0;
          font-size:13px;
          line-height:1.55;
          font-weight:700;
          color:#0f172a;
          word-break:break-word;
        "
      >
        ${safeValue}
      </td>
    </tr>
  `;
}

function renderOptionalDetailRow(
  label: string,
  value: string | null | undefined,
): string {
  const normalized =
    normalizeText(value);

  return normalized
    ? renderDetailRow(
        label,
        normalized,
      )
    : "";
}

export function shell(
  input: EmailShellInput,
): string {
  const title =
    normalizeText(input.title) ||
    "Novera Bank notification";

  const preheader =
    normalizeText(
      input.preheader,
    );

  const actionLabel =
    normalizeText(
      input.actionLabel,
    ) || "Open Novera Bank";

  const actionUrl =
    normalizeUrl(
      input.actionUrl,
      DEFAULT_ACTION_URL,
    );

  const supportUrl =
    normalizeUrl(
      input.supportUrl,
      DEFAULT_SUPPORT_URL,
    );

  const safeTitle =
    escapeHtml(title);

  const safePreheader =
    escapeHtml(preheader);

  const safeActionLabel =
    escapeHtml(actionLabel);

  const safeActionUrl =
    escapeHtml(actionUrl);

  const safeSupportUrl =
    escapeHtml(supportUrl);

  return `<!doctype html>
<html
  lang="en"
  xmlns="http://www.w3.org/1999/xhtml"
>
<head>
  <meta charset="utf-8">
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1"
  >
  <meta
    name="x-apple-disable-message-reformatting"
  >
  <meta
    name="format-detection"
    content="telephone=no,address=no,email=no,date=no,url=no"
  >
  <title>${safeTitle}</title>

  <style>
    @media only screen and (max-width: 640px) {
      .email-container {
        width: 100% !important;
      }

      .email-padding {
        padding-left: 20px !important;
        padding-right: 20px !important;
      }

      .email-title {
        font-size: 25px !important;
        line-height: 1.25 !important;
      }

      .email-button {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        text-align: center !important;
      }
    }
  </style>
</head>

<body
  style="
    margin:0;
    padding:0;
    background-color:#f1f5f9;
    font-family:Arial,Helvetica,sans-serif;
    color:#0f172a;
    -webkit-text-size-adjust:100%;
    -ms-text-size-adjust:100%;
  "
>
  <div
    style="
      display:none;
      max-height:0;
      max-width:0;
      overflow:hidden;
      opacity:0;
      color:transparent;
      mso-hide:all;
    "
  >
    ${safePreheader}
    &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    style="
      width:100%;
      background-color:#f1f5f9;
      border-collapse:collapse;
    "
  >
    <tr>
      <td
        align="center"
        style="padding:32px 16px;"
      >
        <table
          role="presentation"
          width="620"
          cellpadding="0"
          cellspacing="0"
          border="0"
          class="email-container"
          style="
            width:100%;
            max-width:620px;
            background-color:#ffffff;
            border:1px solid #e2e8f0;
            border-radius:24px;
            border-collapse:separate;
            overflow:hidden;
          "
        >
          <tr>
            <td
              class="email-padding"
              style="
                padding:30px 32px;
                background-color:#312e81;
                background-image:linear-gradient(135deg,#145bff 0%,#7c2cff 100%);
                color:#ffffff;
              "
            >
              <div
                style="
                  font-size:12px;
                  line-height:1.4;
                  font-weight:800;
                  letter-spacing:0.12em;
                  text-transform:uppercase;
                "
              >
                NOVERA BANK
              </div>

              <h1
                class="email-title"
                style="
                  margin:12px 0 0;
                  padding:0;
                  font-size:28px;
                  line-height:1.25;
                  font-weight:800;
                  color:#ffffff;
                "
              >
                ${safeTitle}
              </h1>
            </td>
          </tr>

          <tr>
            <td
              class="email-padding"
              style="
                padding:32px;
                font-size:15px;
                line-height:1.7;
                color:#334155;
              "
            >
              ${input.body}

              <table
                role="presentation"
                cellpadding="0"
                cellspacing="0"
                border="0"
                style="
                  margin-top:26px;
                  border-collapse:separate;
                "
              >
                <tr>
                  <td
                    align="center"
                    bgcolor="#4f46e5"
                    style="
                      border-radius:14px;
                      background-color:#4f46e5;
                    "
                  >
                    <a
                      href="${safeActionUrl}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="email-button"
                      style="
                        display:inline-block;
                        padding:14px 22px;
                        border-radius:14px;
                        background-color:#4f46e5;
                        color:#ffffff;
                        text-decoration:none;
                        font-size:14px;
                        line-height:1.4;
                        font-weight:800;
                      "
                    >
                      ${safeActionLabel}
                    </a>
                  </td>
                </tr>
              </table>

              <div
                style="
                  margin-top:28px;
                  padding:16px;
                  border-radius:14px;
                  background-color:#fff7ed;
                  border:1px solid #fed7aa;
                "
              >
                <p
                  style="
                    margin:0;
                    font-size:12px;
                    line-height:1.65;
                    color:#9a3412;
                  "
                >
                  If you did not request or recognize this action, contact Novera Bank support immediately.
                </p>
              </div>

              <p
                style="
                  margin:18px 0 0;
                  font-size:12px;
                  line-height:1.6;
                  color:#64748b;
                "
              >
                Need help?
                <a
                  href="${safeSupportUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  style="
                    color:#4f46e5;
                    text-decoration:none;
                    font-weight:700;
                  "
                >
                  Contact Novera Bank support
                </a>
              </p>
            </td>
          </tr>
        </table>

        <table
          role="presentation"
          width="620"
          cellpadding="0"
          cellspacing="0"
          border="0"
          class="email-container"
          style="
            width:100%;
            max-width:620px;
            border-collapse:collapse;
          "
        >
          <tr>
            <td
              align="center"
              style="
                padding:20px 16px 0;
                font-size:11px;
                line-height:1.6;
                color:#94a3b8;
              "
            >
              This is an automated notification from Novera Bank.
              Please do not send card numbers, CVVs or PINs by email.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderPhysicalCardRequestedEmail(
  input: PhysicalCardRequestedEmailInput,
): string {
  const firstName =
    normalizeText(
      input.firstName,
    ) || "Customer";

  const cardName =
    normalizeText(
      input.cardName,
    ) || "Novera Physical Card";

  const maskedCardNumber =
    normalizeText(
      input.maskedCardNumber,
    ) || "•••• •••• ••••";

  const orderReference =
    normalizeText(
      input.orderReference,
    ) || "Pending";

  const deliveryAddress =
    normalizeMultilineText(
      input.deliveryAddress,
    ) || "To be confirmed";

  const shippingMethod =
    normalizeText(
      input.shippingMethod,
    ) || "Delivery";

  const estimatedDelivery =
    normalizeText(
      input.estimatedDelivery,
    ) || "To be confirmed";

  const formattedTotal =
    normalizeText(
      input.formattedTotal,
    ) || "€0.00";

  const requestedAt =
    normalizeText(
      input.requestedAt,
    ) || "Not available";

  const orderStatus =
    normalizeText(
      input.orderStatus,
    ) || "Request received";

  const detailsRows = [
    renderDetailRow(
      "Order reference",
      orderReference,
    ),

    renderDetailRow(
      "Order status",
      orderStatus,
    ),

    renderDetailRow(
      "Card product",
      cardName,
    ),

    renderOptionalDetailRow(
      "Card network",
      input.cardNetwork,
    ),

    renderOptionalDetailRow(
      "Cardholder name",
      input.cardholderName,
    ),

    renderDetailRow(
      "Card number",
      maskedCardNumber,
    ),

    renderDetailRow(
      "Delivery address",
      deliveryAddress,
    ),

    renderDetailRow(
      "Shipping method",
      shippingMethod,
    ),

    renderDetailRow(
      "Estimated delivery",
      estimatedDelivery,
    ),

    renderDetailRow(
      "Total",
      formattedTotal,
    ),

    renderDetailRow(
      "Requested at",
      requestedAt,
    ),
  ].join("");

  return shell({
    preheader:
      "Your Novera physical card request has been received.",

    title:
      "Physical card request received",

    actionLabel:
      "Track card request",

    actionUrl:
      input.actionUrl,

    supportUrl:
      input.supportUrl,

    body: `
      <p
        style="
          margin:0;
          font-size:16px;
          line-height:1.7;
          color:#0f172a;
        "
      >
        Hello ${escapeHtml(firstName)},
      </p>

      <p
        style="
          margin:14px 0 0;
          font-size:15px;
          line-height:1.7;
          color:#475569;
        "
      >
        We have received your request for a
        <strong style="color:#0f172a;">
          ${escapeHtml(cardName)}
        </strong>.
        Our card operations team will review the request and prepare your card for production.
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
            font-size:13px;
            line-height:1.4;
            font-weight:800;
            color:#0f172a;
          "
        >
          Order summary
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
          ${detailsRows}
        </table>
      </div>

      <div
        style="
          margin-top:20px;
          padding:16px;
          border-radius:14px;
          background-color:#ecfdf5;
          border:1px solid #a7f3d0;
        "
      >
        <p
          style="
            margin:0;
            font-size:12px;
            line-height:1.65;
            color:#047857;
          "
        >
          Your request has been recorded successfully. You can follow its production and delivery progress from your Novera Bank card area.
        </p>
      </div>
    `,
  });
}

export function renderPhysicalCardRequestedEmailText(
  input: PhysicalCardRequestedEmailInput,
): string {
  const firstName =
    normalizeText(
      input.firstName,
    ) || "Customer";

  const lines = [
    "NOVERA BANK",
    "",
    "Physical card request received",
    "",
    `Hello ${firstName},`,
    "",
    `We have received your request for a ${
      normalizeText(
        input.cardName,
      ) || "Novera Physical Card"
    }.`,
    "",
    "ORDER SUMMARY",
    `Order reference: ${
      normalizeText(
        input.orderReference,
      ) || "Pending"
    }`,
    `Order status: ${
      normalizeText(
        input.orderStatus,
      ) || "Request received"
    }`,
    `Card product: ${
      normalizeText(
        input.cardName,
      ) || "Novera Physical Card"
    }`,
  ];

  const cardNetwork =
    normalizeText(
      input.cardNetwork,
    );

  if (cardNetwork) {
    lines.push(
      `Card network: ${cardNetwork}`,
    );
  }

  const cardholderName =
    normalizeText(
      input.cardholderName,
    );

  if (cardholderName) {
    lines.push(
      `Cardholder name: ${cardholderName}`,
    );
  }

  lines.push(
    `Card number: ${
      normalizeText(
        input.maskedCardNumber,
      ) || "•••• •••• ••••"
    }`,

    `Delivery address: ${
      normalizeMultilineText(
        input.deliveryAddress,
      ) || "To be confirmed"
    }`,

    `Shipping method: ${
      normalizeText(
        input.shippingMethod,
      ) || "Delivery"
    }`,

    `Estimated delivery: ${
      normalizeText(
        input.estimatedDelivery,
      ) || "To be confirmed"
    }`,

    `Total: ${
      normalizeText(
        input.formattedTotal,
      ) || "€0.00"
    }`,

    `Requested at: ${
      normalizeText(
        input.requestedAt,
      ) || "Not available"
    }`,

    "",
    `Track your card request: ${normalizeUrl(
      input.actionUrl,
      DEFAULT_ACTION_URL,
    )}`,

    "",
    "If you did not request or recognize this action, contact Novera Bank support immediately.",

    `Support: ${normalizeUrl(
      input.supportUrl,
      DEFAULT_SUPPORT_URL,
    )}`,

    "",
    "Never share your full card number, CVV or PIN by email.",
  );

  return lines.join("\n");
}
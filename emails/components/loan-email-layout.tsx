import type { ReactNode } from "react";

type LoanEmailLayoutProps = {
  previewText: string;
  title: string;
  children: ReactNode;
  actionLabel?: string;
  actionUrl?: string;
  supportEmail?: string;
};

const BRAND = {
  violet: "#6d28d9",
  indigo: "#4f46e5",
  text: "#0f172a",
  muted: "#64748b",
  border: "#e2e8f0",
  surface: "#ffffff",
  background: "#f8fafc",
};

export default function LoanEmailLayout({
  previewText,
  title,
  children,
  actionLabel,
  actionUrl,
  supportEmail = "support@my-novera.com",
}: LoanEmailLayoutProps) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />
        <title>{title}</title>
      </head>

      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: BRAND.background,
          color: BRAND.text,
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div
          style={{
            display: "none",
            maxHeight: 0,
            overflow: "hidden",
            opacity: 0,
          }}
        >
          {previewText}
        </div>

        <table
          role="presentation"
          width="100%"
          cellPadding="0"
          cellSpacing="0"
          style={{
            width: "100%",
            backgroundColor: BRAND.background,
          }}
        >
          <tbody>
            <tr>
              <td align="center" style={{ padding: "32px 16px" }}>
                <table
                  role="presentation"
                  width="100%"
                  cellPadding="0"
                  cellSpacing="0"
                  style={{
                    width: "100%",
                    maxWidth: 620,
                    backgroundColor: BRAND.surface,
                    border: `1px solid ${BRAND.border}`,
                    borderRadius: 24,
                    overflow: "hidden",
                    boxShadow:
                      "0 18px 50px rgba(15, 23, 42, 0.08)",
                  }}
                >
                  <tbody>
                    <tr>
                      <td
                        style={{
                          padding: "28px 28px 30px",
                          color: "#ffffff",
                          background:
                            "linear-gradient(135deg, #6d28d9 0%, #4f46e5 55%, #2563eb 100%)",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 12,
                            lineHeight: "18px",
                            fontWeight: 700,
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                          }}
                        >
                          Novera Bank
                        </div>

                        <h1
                          style={{
                            margin: "12px 0 0",
                            fontSize: 28,
                            lineHeight: "34px",
                            fontWeight: 800,
                          }}
                        >
                          {title}
                        </h1>
                      </td>
                    </tr>

                    <tr>
                      <td style={{ padding: "30px 28px 32px" }}>
                        {children}

                        {actionLabel && actionUrl ? (
                          <div style={{ marginTop: 28 }}>
                            <a
                              href={actionUrl}
                              style={{
                                display: "inline-block",
                                padding: "14px 20px",
                                borderRadius: 14,
                                backgroundColor: BRAND.violet,
                                color: "#ffffff",
                                textDecoration: "none",
                                fontSize: 14,
                                lineHeight: "20px",
                                fontWeight: 800,
                              }}
                            >
                              {actionLabel}
                            </a>
                          </div>
                        ) : null}
                      </td>
                    </tr>

                    <tr>
                      <td
                        style={{
                          padding: "22px 28px",
                          backgroundColor: "#f8fafc",
                          borderTop: `1px solid ${BRAND.border}`,
                          textAlign: "center",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: 12,
                            lineHeight: "19px",
                            color: BRAND.muted,
                          }}
                        >
                          This is an automated message from Novera Bank.
                          Please do not share your password, security code,
                          or account credentials.
                        </p>

                        <p
                          style={{
                            margin: "8px 0 0",
                            fontSize: 12,
                            lineHeight: "19px",
                            color: BRAND.muted,
                          }}
                        >
                          Need help? Contact{" "}
                          <a
                            href={`mailto:${supportEmail}`}
                            style={{
                              color: BRAND.indigo,
                              textDecoration: "none",
                              fontWeight: 700,
                            }}
                          >
                            {supportEmail}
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
    </html>
  );
}

export function EmailParagraph({
  children,
  muted = false,
}: {
  children: ReactNode;
  muted?: boolean;
}) {
  return (
    <p
      style={{
        margin: "0 0 16px",
        fontSize: 15,
        lineHeight: "24px",
        color: muted ? BRAND.muted : BRAND.text,
      }}
    >
      {children}
    </p>
  );
}

export function EmailDetails({
  items,
}: {
  items: Array<{
    label: string;
    value: string;
    highlight?: boolean;
  }>;
}) {
  return (
    <table
      role="presentation"
      width="100%"
      cellPadding="0"
      cellSpacing="0"
      style={{
        width: "100%",
        marginTop: 24,
        border: `1px solid ${BRAND.border}`,
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      <tbody>
        {items.map((item, index) => (
          <tr key={`${item.label}-${index}`}>
            <td
              style={{
                padding: "14px 16px",
                fontSize: 13,
                lineHeight: "20px",
                color: BRAND.muted,
                borderBottom:
                  index === items.length - 1
                    ? "none"
                    : `1px solid ${BRAND.border}`,
              }}
            >
              {item.label}
            </td>

            <td
              align="right"
              style={{
                padding: "14px 16px",
                fontSize: 14,
                lineHeight: "20px",
                color: item.highlight
                  ? BRAND.violet
                  : BRAND.text,
                fontWeight: 800,
                borderBottom:
                  index === items.length - 1
                    ? "none"
                    : `1px solid ${BRAND.border}`,
              }}
            >
              {item.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

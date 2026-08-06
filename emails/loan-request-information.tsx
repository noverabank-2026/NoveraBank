import LoanEmailLayout, {
  EmailDetails,
  EmailParagraph,
} from "@/emails/components/loan-email-layout";
import type {
  LoanRequestInformationEmailProps,
} from "@/emails/types";

export const subject =
  "Additional information is required for your loan application";

type DetailItem = {
  label: string;
  value: string;
  highlight?: boolean;
};

export default function LoanRequestInformationEmail({
  firstName,
  loanReference,
  requestedItems,
  deadline,
  message,
  appUrl = "https://my-novera.com",
  supportEmail = "support@my-novera.com",
}: LoanRequestInformationEmailProps) {
  const detailItems: DetailItem[] = [
    {
      label: "Loan reference",
      value: loanReference,
    },
  ];

  if (deadline) {
    detailItems.push({
      label: "Response deadline",
      value: deadline,
      highlight: true,
    });
  }

  return (
    <LoanEmailLayout
      previewText="Additional information is required to continue reviewing your Novera Bank loan application."
      title="Additional information required"
      actionLabel="Complete your application"
      actionUrl={`${appUrl.replace(/\/+$/, "")}/loans`}
      supportEmail={supportEmail}
    >
      <EmailParagraph>Hello {firstName},</EmailParagraph>

      <EmailParagraph>
        We need some additional information before we can continue
        reviewing your loan application.
      </EmailParagraph>

      {message ? (
        <EmailParagraph muted>{message}</EmailParagraph>
      ) : null}

      <div
        style={{
          marginTop: 24,
          padding: 18,
          borderRadius: 16,
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
        }}
      >
        <p
          style={{
            margin: "0 0 10px",
            fontSize: 14,
            lineHeight: "20px",
            fontWeight: 800,
            color: "#0f172a",
          }}
        >
          Requested information
        </p>

        <ul
          style={{
            margin: 0,
            paddingLeft: 20,
            color: "#475569",
            fontSize: 14,
            lineHeight: "22px",
          }}
        >
          {requestedItems.map((item, index) => (
            <li
              key={`${item}-${index}`}
              style={{
                marginBottom:
                  index === requestedItems.length - 1 ? 0 : 6,
              }}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      <EmailDetails items={detailItems} />
    </LoanEmailLayout>
  );
}
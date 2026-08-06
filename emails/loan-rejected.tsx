import LoanEmailLayout, {
  EmailDetails,
  EmailParagraph,
} from "@/emails/components/loan-email-layout";
import type {
  LoanRejectedEmailProps,
} from "@/emails/types";

export const subject =
  "Update regarding your loan application";

export default function LoanRejectedEmail({
  firstName,
  loanReference,
  reason,
  appUrl = "https://my-novera.com",
  supportEmail = "support@my-novera.com",
}: LoanRejectedEmailProps) {
  const detailItems = [
    {
      label: "Loan reference",
      value: loanReference,
    },
    {
      label: "Decision",
      value: "Not approved",
    },
  ];

  if (reason) {
    detailItems.push({
      label: "Reason",
      value: reason,
    });
  }

  return (
    <LoanEmailLayout
      previewText="There is an important update regarding your Novera Bank loan application."
      title="Loan application update"
      actionLabel="Contact support"
      actionUrl={`${appUrl.replace(/\/+$/, "")}/help`}
      supportEmail={supportEmail}
    >
      <EmailParagraph>Hello {firstName},</EmailParagraph>

      <EmailParagraph>
        After reviewing your application, we are unable to approve
        the loan at this time.
      </EmailParagraph>

      <EmailParagraph muted>
        This decision applies only to the current application and
        does not affect your Novera Bank account.
      </EmailParagraph>

      <EmailDetails items={detailItems} />
    </LoanEmailLayout>
  );
}

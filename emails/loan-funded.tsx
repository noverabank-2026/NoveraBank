import LoanEmailLayout, {
  EmailDetails,
  EmailParagraph,
} from "@/emails/components/loan-email-layout";
import type {
  LoanFundedEmailProps,
} from "@/emails/types";

export const subject =
  "Your Novera Bank loan has been funded";

export default function LoanFundedEmail({
  firstName,
  loanReference,
  fundedAmount,
  currency = "EUR",
  destinationIban,
  fundedAt,
  appUrl = "https://my-novera.com",
  supportEmail = "support@my-novera.com",
}: LoanFundedEmailProps) {
  return (
    <LoanEmailLayout
      previewText="Your approved loan funds have been credited to your Novera account."
      title="Your loan has been funded"
      actionLabel="Open dashboard"
      actionUrl={`${appUrl.replace(/\/+$/, "")}/dashboard`}
      supportEmail={supportEmail}
    >
      <EmailParagraph>Hello {firstName},</EmailParagraph>

      <EmailParagraph>
        Your approved loan funds have been credited successfully to
        your Novera Bank account.
      </EmailParagraph>

      <EmailParagraph muted>
        The credited amount is now included in your available
        balance. You can review the transaction and repayment details
        from your dashboard.
      </EmailParagraph>

      <EmailDetails
        items={[
          {
            label: "Loan reference",
            value: loanReference,
          },
          {
            label: "Amount credited",
            value: `${fundedAmount} ${currency}`,
            highlight: true,
          },
          {
            label: "Destination IBAN",
            value: destinationIban,
          },
          {
            label: "Funding date",
            value: fundedAt,
          },
        ]}
      />
    </LoanEmailLayout>
  );
}

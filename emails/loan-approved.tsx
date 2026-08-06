import LoanEmailLayout, {
  EmailDetails,
  EmailParagraph,
} from "@/emails/components/loan-email-layout";
import type {
  LoanApprovedEmailProps,
} from "@/emails/types";

export const subject =
  "Your loan application has been approved";

export default function LoanApprovedEmail({
  firstName,
  loanReference,
  approvedAmount,
  currency = "EUR",
  annualInterestRate,
  termMonths,
  monthlyPayment,
  appUrl = "https://my-novera.com",
  supportEmail = "support@my-novera.com",
}: LoanApprovedEmailProps) {
  return (
    <LoanEmailLayout
      previewText="Your Novera Bank loan application has been approved."
      title="Your loan has been approved"
      actionLabel="View loan details"
      actionUrl={`${appUrl.replace(/\/+$/, "")}/loans`}
      supportEmail={supportEmail}
    >
      <EmailParagraph>Hello {firstName},</EmailParagraph>

      <EmailParagraph>
        We are pleased to let you know that your loan application
        has been approved.
      </EmailParagraph>

      <EmailParagraph muted>
        Please review the approved terms below. Funding will be
        completed after all required checks and confirmations are
        successfully finalized.
      </EmailParagraph>

      <EmailDetails
        items={[
          {
            label: "Loan reference",
            value: loanReference,
          },
          {
            label: "Approved amount",
            value: `${approvedAmount} ${currency}`,
            highlight: true,
          },
          {
            label: "Annual interest rate",
            value: annualInterestRate,
          },
          {
            label: "Repayment term",
            value: `${termMonths} months`,
          },
          {
            label: "Estimated monthly payment",
            value: `${monthlyPayment} ${currency}`,
          },
        ]}
      />
    </LoanEmailLayout>
  );
}

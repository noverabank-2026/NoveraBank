export type LoanEmailBaseProps = {
  firstName: string;
  loanReference: string;
  appUrl?: string;
  supportEmail?: string;
};

export type LoanApprovedEmailProps = LoanEmailBaseProps & {
  approvedAmount: string;
  currency?: string;
  annualInterestRate: string;
  termMonths: number;
  monthlyPayment: string;
};

export type LoanFundedEmailProps = LoanEmailBaseProps & {
  fundedAmount: string;
  currency?: string;
  destinationIban: string;
  fundedAt: string;
};

export type LoanRejectedEmailProps = LoanEmailBaseProps & {
  reason?: string | null;
};

export type LoanRequestInformationEmailProps =
  LoanEmailBaseProps & {
    requestedItems: string[];
    deadline?: string | null;
    message?: string | null;
  };

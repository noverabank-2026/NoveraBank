import {
  createLoanNotification,
} from "@/lib/loans/notifications";

export type LoanApprovedNotificationInput = {
  userId: string;
  applicationId: string;
  applicationPublicId: string;
  loanId?: string | null;
  loanPublicId?: string | null;
  loanNumber?: string | null;
  approvedAmount?: number | null;
  currency?: string | null;
};

export async function createLoanApprovedNotification({
  userId,
  applicationId,
  applicationPublicId,
  loanId = null,
  loanPublicId = null,
  loanNumber = null,
  approvedAmount = null,
  currency = null,
}: LoanApprovedNotificationInput) {
  return createLoanNotification({
    userId,
    title: "Loan application approved",
    body:
      "Your loan application has been approved. Open Novera to review the loan details.",
    data: {
      applicationId,
      applicationPublicId,
      loanId,
      loanPublicId,
      loanNumber,
      approvedAmount,
      currency,
      status: "APPROVED",
    },
  });
}

import {
  createLoanNotification,
} from "@/lib/loans/notifications";

export type LoanRejectedNotificationInput = {
  userId: string;
  applicationId: string;
  applicationPublicId: string;
  rejectionCode?: string | null;
  rejectionReason?: string | null;
};

export async function createLoanRejectedNotification({
  userId,
  applicationId,
  applicationPublicId,
  rejectionCode = null,
  rejectionReason = null,
}: LoanRejectedNotificationInput) {
  return createLoanNotification({
    userId,
    title: "Loan application update",
    body:
      "Your loan application was not approved. Open Novera to review the application status.",
    data: {
      applicationId,
      applicationPublicId,
      rejectionCode,
      rejectionReason,
      status: "REJECTED",
    },
  });
}

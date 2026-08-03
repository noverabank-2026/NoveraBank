import {
  createLoanNotification,
} from "@/lib/loans/notifications";

export type LoanCreatedNotificationInput = {
  userId: string;
  applicationId: string;
  applicationPublicId: string;
};

export async function createLoanCreatedNotification({
  userId,
  applicationId,
  applicationPublicId,
}: LoanCreatedNotificationInput) {
  return createLoanNotification({
    userId,
    title: "Loan application submitted",
    body:
      "Your loan application has been submitted successfully and is now under review.",
    data: {
      applicationId,
      applicationPublicId,
      status: "SUBMITTED",
    },
  });
}

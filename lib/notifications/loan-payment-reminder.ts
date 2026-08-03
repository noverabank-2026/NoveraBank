import {
  createLoanNotification,
} from "@/lib/loans/notifications";

export type LoanPaymentReminderNotificationInput = {
  userId: string;
  loanId: string;
  loanPublicId: string;
  loanNumber: string;
  installmentId?: string | null;
  installmentNumber?: number | null;
  amountDue: number;
  currency: string;
  dueDate: Date;
};

export async function createLoanPaymentReminderNotification({
  userId,
  loanId,
  loanPublicId,
  loanNumber,
  installmentId = null,
  installmentNumber = null,
  amountDue,
  currency,
  dueDate,
}: LoanPaymentReminderNotificationInput) {
  return createLoanNotification({
    userId,
    title: "Loan payment reminder",
    body:
      "A loan payment is due soon. Open Novera to review the amount and payment date.",
    data: {
      loanId,
      loanPublicId,
      loanNumber,
      installmentId,
      installmentNumber,
      amountDue,
      currency,
      dueDate: dueDate.toISOString(),
      status: "PAYMENT_DUE",
    },
  });
}

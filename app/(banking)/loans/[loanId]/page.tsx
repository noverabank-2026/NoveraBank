"use client";

import { useParams } from "next/navigation";

import DocumentsCard from "@/components/loans/details/documents-card";
import DownloadContractButton from "@/components/loans/details/download-contract-button";
import LoanDetailsHeader from "@/components/loans/details/loan-details-header";
import LoanOverview from "@/components/loans/details/loan-overview";
import MakePaymentButton from "@/components/loans/details/make-payment-button";
import PaymentHistory from "@/components/loans/details/payment-history";
import RepaymentProgress from "@/components/loans/details/repayment-progress";
import ErrorState from "@/components/loans/error-state";
import LoadingState from "@/components/loans/loading-state";
import { useLoan } from "@/hooks/loans/use-loan";
import { useLoanDocuments } from "@/hooks/loans/use-loan-documents";
import { useLoanPaymentHistory } from "@/hooks/loans/use-loan-payment-history";

export default function LoanDetailsPage() {
  const params = useParams<{
    loanId: string;
  }>();

  const loanId = params.loanId;

  const {
    loan,
    loading,
    error,
    refresh,
  } = useLoan(loanId);

  const {
    payments,
  } = useLoanPaymentHistory(
    loanId,
    Boolean(loanId),
  );

  const {
    documents,
  } = useLoanDocuments(
    loan?.applicationId ?? null,
    Boolean(loan?.applicationId),
  );

  if (loading) {
    return (
      <div className="px-4 py-6">
        <LoadingState />
      </div>
    );
  }

  if (error || !loan) {
    return (
      <div className="px-4 py-8">
        <ErrorState
          message={
            error ||
            "The loan could not be found."
          }
          onRetry={() => {
            void refresh();
          }}
        />
      </div>
    );
  }

  const progressPercentage =
    loan.principalAmount > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((loan.principalAmount -
              loan.outstandingPrincipal) /
              loan.principalAmount) *
              100,
          ),
        )
      : 0;

  return (
    <>
      <LoanDetailsHeader
        loanNumber={loan.loanNumber}
        status={loan.status}
      />

      <div className="space-y-5 px-4 pb-8">
        <LoanOverview loan={loan} />

        <RepaymentProgress
          principalAmount={
            loan.principalAmount
          }
          outstandingPrincipal={
            loan.outstandingPrincipal
          }
          currency={loan.currency}
          progressPercentage={
            progressPercentage
          }
        />

        <PaymentHistory
          loanId={loan.publicId}
          payments={payments}
        />

        <DocumentsCard
          loanId={loan.publicId}
          documents={documents}
        />

        <MakePaymentButton
          loanId={loan.publicId}
          disabled={
            loan.status === "PAID_OFF"
          }
        />

        <DownloadContractButton
          disabled
          onDownload={() => undefined}
          label="Contract Download Unavailable"
        />
      </div>
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useState,
} from "react";

import ApplicationProgress from "@/components/loans/apply/application-progress";
import LoanApplicationHeader from "@/components/loans/apply/loan-application-header";
import ReviewCard from "@/components/loans/apply/review-card";
import ErrorState from "@/components/loans/error-state";
import SubmitButton from "@/components/loans/forms/submit-button";
import TermsCheckbox from "@/components/loans/forms/terms-checkbox";
import LoadingState from "@/components/loans/loading-state";
import { useLoanApplication } from "@/hooks/loans/use-loan-application";
import { useLoanQuote } from "@/hooks/loans/use-loan-quote";
import type { LoanApplicationInput } from "@/types/loan-application";
import type { LoanProductDefinition } from "@/types/loan-product";
import type { LoanQuote } from "@/types/loan-quote";

const PRODUCT_STORAGE_KEY =
  "novera:loan-application:product";
const DETAILS_STORAGE_KEY =
  "novera:loan-application:details";
const SUCCESS_STORAGE_KEY =
  "novera:loan-application:success";

export default function LoanReviewPage() {
  const router = useRouter();

  const [product, setProduct] =
    useState<LoanProductDefinition | null>(
      null,
    );
  const [application, setApplication] =
    useState<LoanApplicationInput | null>(
      null,
    );
  const [quote, setQuote] =
    useState<LoanQuote | null>(null);
  const [accepted, setAccepted] =
    useState(false);

  const {
    createQuote,
    loading: quoteLoading,
    error: quoteError,
  } = useLoanQuote();

  const {
    submitApplication,
    loading: submitLoading,
    error: submitError,
  } = useLoanApplication();

  useEffect(() => {
    const productRaw =
      sessionStorage.getItem(
        PRODUCT_STORAGE_KEY,
      );
    const detailsRaw =
      sessionStorage.getItem(
        DETAILS_STORAGE_KEY,
      );

    if (!productRaw || !detailsRaw) {
      router.replace("/loans/apply");
      return;
    }

    try {
      const parsedProduct =
        JSON.parse(
          productRaw,
        ) as LoanProductDefinition;

      const parsedApplication =
        JSON.parse(
          detailsRaw,
        ) as LoanApplicationInput;

      setProduct(parsedProduct);
      setApplication(parsedApplication);

      void createQuote({
        type: parsedApplication.type,
        amount:
          parsedApplication.requestedAmount,
        termMonths:
          parsedApplication.requestedTermMonths,
        currency:
          parsedApplication.currency,
        monthlyIncome:
          parsedApplication.monthlyIncome ??
          undefined,
        monthlyExpenses:
          parsedApplication.monthlyExpenses ??
          undefined,
        existingDebt:
          parsedApplication.existingDebt ??
          undefined,
      }).then(setQuote);
    } catch {
      router.replace("/loans/apply");
    }
  }, [createQuote, router]);

  async function handleSubmit(): Promise<void> {
    if (
      !application ||
      !accepted
    ) {
      return;
    }

    const created =
      await submitApplication({
        ...application,
        termsAccepted: true,
      });

    if (!created) {
      return;
    }

    sessionStorage.setItem(
      SUCCESS_STORAGE_KEY,
      JSON.stringify(created),
    );

    sessionStorage.removeItem(
      PRODUCT_STORAGE_KEY,
    );
    sessionStorage.removeItem(
      DETAILS_STORAGE_KEY,
    );

    router.push("/loans/apply/success");
  }

  if (
    !product ||
    !application ||
    quoteLoading
  ) {
    return (
      <div className="px-4 py-6">
        <LoadingState
          cardCount={3}
          showSummary={false}
        />
      </div>
    );
  }

  return (
    <>
      <LoanApplicationHeader
        subtitle="Review the information before submitting your application."
        onHelp={() =>
          router.push("/loans/support")
        }
      />

      <ApplicationProgress currentStep={3} />

      <div className="space-y-5 px-4 pb-8">
        {quoteError ? (
          <ErrorState
            title="Unable to prepare the review"
            message={quoteError}
          />
        ) : quote ? (
          <>
            <ReviewCard
              product={product}
              application={application}
              quote={quote}
            />

            <TermsCheckbox
              checked={accepted}
              disabled={submitLoading}
              onChange={setAccepted}
            />

            {submitError ? (
              <ErrorState
                title="Application not submitted"
                message={submitError}
              />
            ) : null}

            <SubmitButton
              type="button"
              label="Submit Application"
              loadingLabel="Submitting..."
              loading={submitLoading}
              disabled={!accepted}
              onClick={() => {
                void handleSubmit();
              }}
            />
          </>
        ) : null}
      </div>
    </>
  );
}

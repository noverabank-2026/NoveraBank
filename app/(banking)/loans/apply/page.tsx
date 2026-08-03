"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import ApplicationProgress from "@/components/loans/apply/application-progress";
import BalanceRequirementBanner from "@/components/loans/apply/balance-requirement-banner";
import LoanApplicationHeader from "@/components/loans/apply/loan-application-header";
import LoanTypeList from "@/components/loans/apply/loan-type-list";
import FeatureGrid from "@/components/loans/feature-grid";
import ErrorState from "@/components/loans/error-state";
import LoadingState from "@/components/loans/loading-state";
import SubmitButton from "@/components/loans/forms/submit-button";
import SupportBanner from "@/components/loans/support-banner";
import { useLoanProducts } from "@/hooks/loans/use-loan-products";
import type { LoanProductDefinition } from "@/types/loan-product";

const STORAGE_KEY =
  "novera:loan-application:product";

export default function ApplyLoanPage() {
  const router = useRouter();
  const {
    products,
    loading,
    error,
    refresh,
  } = useLoanProducts();

  const [selectedProduct, setSelectedProduct] =
    useState<LoanProductDefinition | null>(
      null,
    );

  function continueToDetails(): void {
    if (!selectedProduct) {
      return;
    }

    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(selectedProduct),
    );

    router.push("/loans/apply/details");
  }

  return (
    <>
      <LoanApplicationHeader
        subtitle="Choose the loan product that best fits your needs."
        onHelp={() =>
          router.push("/loans/support")
        }
      />

      <ApplicationProgress currentStep={1} />

      <div className="space-y-6 px-4 pb-8">
        {loading ? (
          <LoadingState
            cardCount={4}
            showSummary={false}
          />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => {
              void refresh();
            }}
          />
        ) : (
          <>
            <LoanTypeList
              products={products}
              selectedProductCode={
                selectedProduct?.code ??
                null
              }
              onSelect={setSelectedProduct}
            />

            {selectedProduct ? (
              <BalanceRequirementBanner
                rate={
                  selectedProduct.balanceRequirementRate
                }
                message={
                  selectedProduct.balanceRequirementMessage
                }
              />
            ) : null}

            <SubmitButton
              type="button"
              label="Continue"
              disabled={!selectedProduct}
              onClick={continueToDetails}
            />

            <SupportBanner />
            <FeatureGrid />
          </>
        )}
      </div>
    </>
  );
}

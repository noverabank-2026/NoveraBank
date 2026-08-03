"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useState,
} from "react";

import ApplicationProgress from "@/components/loans/apply/application-progress";
import LoanApplicationHeader from "@/components/loans/apply/loan-application-header";
import LoanDetailsForm from "@/components/loans/apply/loan-details-form";
import LoadingState from "@/components/loans/loading-state";
import type { LoanApplicationInput } from "@/types/loan-application";
import type { LoanProductDefinition } from "@/types/loan-product";

const PRODUCT_STORAGE_KEY =
  "novera:loan-application:product";
const DETAILS_STORAGE_KEY =
  "novera:loan-application:details";

export default function LoanDetailsPage() {
  const router = useRouter();

  const [product, setProduct] =
    useState<LoanProductDefinition | null>(
      null,
    );

  useEffect(() => {
    const raw =
      sessionStorage.getItem(
        PRODUCT_STORAGE_KEY,
      );

    if (!raw) {
      router.replace("/loans/apply");
      return;
    }

    try {
      setProduct(
        JSON.parse(
          raw,
        ) as LoanProductDefinition,
      );
    } catch {
      sessionStorage.removeItem(
        PRODUCT_STORAGE_KEY,
      );
      router.replace("/loans/apply");
    }
  }, [router]);

  if (!product) {
    return (
      <div className="px-4 py-6">
        <LoadingState
          cardCount={3}
          showSummary={false}
        />
      </div>
    );
  }

  async function handleSubmit(
    input: LoanApplicationInput,
  ): Promise<void> {
    sessionStorage.setItem(
      DETAILS_STORAGE_KEY,
      JSON.stringify(input),
    );

    router.push("/loans/apply/review");
  }

  return (
    <>
      <LoanApplicationHeader
        subtitle={`Complete the details for ${product.name}.`}
        onHelp={() =>
          router.push("/loans/support")
        }
      />

      <ApplicationProgress currentStep={2} />

      <div className="px-4 pb-8">
        <LoanDetailsForm
          product={product}
          onSubmit={handleSubmit}
        />
      </div>
    </>
  );
}

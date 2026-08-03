"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useState,
} from "react";

import ApplicationProgress from "@/components/loans/apply/application-progress";
import SubmitSuccessCard from "@/components/loans/apply/submit-success-card";
import LoanApplicationHeader from "@/components/loans/apply/loan-application-header";
import LoadingState from "@/components/loans/loading-state";

const SUCCESS_STORAGE_KEY =
  "novera:loan-application:success";

type StoredApplication = {
  id: string;
  publicId: string;
};

export default function LoanSuccessPage() {
  const router = useRouter();

  const [application, setApplication] =
    useState<StoredApplication | null>(
      null,
    );

  useEffect(() => {
    const raw =
      sessionStorage.getItem(
        SUCCESS_STORAGE_KEY,
      );

    if (!raw) {
      router.replace("/loans");
      return;
    }

    try {
      setApplication(
        JSON.parse(raw) as StoredApplication,
      );
    } catch {
      router.replace("/loans");
    }
  }, [router]);

  if (!application) {
    return (
      <div className="px-4 py-6">
        <LoadingState
          cardCount={1}
          showSummary={false}
        />
      </div>
    );
  }

  return (
    <>
      <LoanApplicationHeader
        subtitle="Your application has been submitted."
      />

      <ApplicationProgress currentStep={4} />

      <div className="px-4 pb-8">
        <SubmitSuccessCard
          applicationReference={
            application.publicId
          }
        />
      </div>
    </>
  );
}

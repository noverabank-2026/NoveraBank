"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

import KycLayout from "@/components/kyc/kyc-layout";
import KycProgress from "@/components/kyc/kyc-progress";
import PersonalInformationForm from "@/components/kyc/personal-information-form";
import type {
  PersonalInformationPayload,
} from "@/components/kyc/personal-information-form";

export default function PersonalInformationPage() {
  const router = useRouter();

  const handleSuccess = useCallback(
    async (
      _values: PersonalInformationPayload,
    ): Promise<void> => {
      router.push("/kyc/documents");
    },
    [router],
  );

  return (
    <KycLayout
      progress={
        <KycProgress currentStep="personal-information" />
      }
      title="Let's verify your identity"
      description="Enter your legal information exactly as it appears on your identity document."
      backHref="/dashboard"
      contentSize="medium"
    >
      <PersonalInformationForm
        submitEndpoint="/api/kyc/personal-information"
        onSuccess={handleSuccess}
      />
    </KycLayout>
  );
}
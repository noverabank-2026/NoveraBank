"use client";

import { useRouter } from "next/navigation";

import KycLayout from "@/components/kyc/kyc-layout";
import KycProgress from "@/components/kyc/kyc-progress";
import PersonalInformationForm from "@/components/kyc/personal-information-form";

export default function PersonalInformationPage() {
  const router = useRouter();

  return (
    <KycLayout
      progress={<KycProgress currentStep="personal-information" />}
      title="Let's verify your identity"
      description="Enter your legal information exactly as it appears on your identity document."
      backHref="/dashboard"
      contentSize="medium"
    >
      <PersonalInformationForm
        onSuccess={() => {
          router.push("/kyc/documents");
        }}
      />
    </KycLayout>
  );
}

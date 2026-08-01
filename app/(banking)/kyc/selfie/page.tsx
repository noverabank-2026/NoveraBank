"use client";

import { useState } from "react";

import KycLayout from "@/components/kyc/kyc-layout";
import KycProgress from "@/components/kyc/kyc-progress";
import SelfieUpload, {
  type UploadedKycSelfie,
} from "@/components/kyc/selfie-upload";

export default function SelfiePage() {
  const [uploadedSelfie, setUploadedSelfie] =
    useState<UploadedKycSelfie | null>(null);

  return (
    <KycLayout
      progress={<KycProgress currentStep="selfie" />}
      title="Complete your selfie check"
      description="Take a clear selfie so we can compare your face with the identity document you uploaded."
      backHref="/kyc/documents"
      primaryActionLabel="Review my information"
      primaryActionHref="/kyc/review"
      primaryActionDisabled={!uploadedSelfie}
      stickyActions
      contentSize="medium"
    >
      <SelfieUpload
        autoUpload
        onUploadSuccess={(selfie) => {
          setUploadedSelfie(selfie);
        }}
        onRemove={() => {
          setUploadedSelfie(null);
        }}
      />
    </KycLayout>
  );
}

"use client";

import { useState } from "react";

import DocumentUploadCard, {
  type UploadedKycDocument,
} from "@/components/kyc/document-upload-card";
import KycLayout from "@/components/kyc/kyc-layout";
import KycProgress from "@/components/kyc/kyc-progress";

export default function DocumentsPage() {
  const [uploadedDocument, setUploadedDocument] =
    useState<UploadedKycDocument | null>(null);

  return (
    <KycLayout
      progress={<KycProgress currentStep="documents" />}
      title="Upload your identity document"
      description="Choose one valid government-issued document. Make sure every detail is clear and readable."
      backHref="/kyc/personal-information"
      primaryActionLabel="Continue to selfie"
      primaryActionHref="/kyc/selfie"
      primaryActionDisabled={!uploadedDocument}
      stickyActions
      contentSize="medium"
    >
      <DocumentUploadCard
        autoUpload
        required
        onUploadSuccess={(document) => {
          setUploadedDocument(document);
        }}
        onRemove={() => {
          setUploadedDocument(null);
        }}
      />
    </KycLayout>
  );
}

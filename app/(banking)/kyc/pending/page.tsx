"use client";

import { useRouter } from "next/navigation";

import KycLayout from "@/components/kyc/kyc-layout";
import KycProgress from "@/components/kyc/kyc-progress";
import KycStatusCard from "@/components/kyc/kyc-status-card";

export default function PendingPage() {
  const router = useRouter();

  return (
    <KycLayout
      progress={<KycProgress currentStep="review" />}
      title="Verification submitted"
      description="Your information has been sent securely to our compliance team."
      backHref="/dashboard"
      contentSize="medium"
    >
      <KycStatusCard
        enablePolling
        pollInterval={15000}
        autoRedirectOnApproved={false}
        onApproved={() => {
          router.replace("/kyc/verified");
        }}
      />
    </KycLayout>
  );
}

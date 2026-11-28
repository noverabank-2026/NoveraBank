"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import KycLayout from "@/components/kyc/kyc-layout";
import KycProgress from "@/components/kyc/kyc-progress";
import PersonalInformationForm from "@/components/kyc/personal-information-form";
import type {
  PersonalInformationFormValues,
} from "@/components/kyc/personal-information-form";

export default function PersonalInformationPage() {
  const router = useRouter();
  const [initialValues, setInitialValues] = useState<(Partial<PersonalInformationFormValues> & { email?: string; phone?: string | null }) | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/kyc/personal-information", {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load personal information");
        const data = await response.json();
        if (!data.success || !data.personalInformation) throw new Error("Invalid response");
        if (!controller.signal.aborted) setInitialValues(data.personalInformation);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(true);
      });
    return () => controller.abort();
  }, [attempt]);

  const handleSuccess = useCallback(
    async (): Promise<void> => {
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
      {initialValues ? (
        <>
          <section aria-label="Contact information" className="mb-4 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
            <p><strong>Email:</strong> {initialValues.email || "—"}</p>
            <p className="mt-2"><strong>Phone:</strong> {initialValues.phone || "—"}</p>
          </section>
          <PersonalInformationForm
            initialValues={initialValues}
            submitEndpoint="/api/kyc/personal-information"
            onSuccess={handleSuccess}
          />
        </>
      ) : loadError ? (
        <div role="alert" className="space-y-3 text-sm text-red-700">
          <p>We could not load your information. Please try again.</p>
          <button type="button" className="rounded-lg bg-violet-700 px-4 py-2 text-white" onClick={() => { setLoadError(false); setAttempt((value) => value + 1); }}>Try again</button>
        </div>
      ) : <p role="status">Loading your information…</p>}
    </KycLayout>
  );
}

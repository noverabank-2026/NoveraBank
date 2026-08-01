"use client";

import { LoaderCircle, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import KycLayout from "@/components/kyc/kyc-layout";

type KycStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "MORE_INFORMATION_REQUIRED";

type StatusResponse = {
  status?: KycStatus;
};

function getDestination(status: KycStatus): string {
  switch (status) {
    case "NOT_STARTED":
      return "/kyc/personal-information";
    case "IN_PROGRESS":
      return "/kyc/personal-information";
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return "/kyc/pending";
    case "APPROVED":
      return "/kyc/verified";
    case "REJECTED":
    case "MORE_INFORMATION_REQUIRED":
      return "/kyc/personal-information";
    default:
      return "/kyc/personal-information";
  }
}

export default function KycPage() {
  const router = useRouter();
  const [message, setMessage] = useState(
    "Loading your verification status…",
  );

  useEffect(() => {
    let active = true;

    async function resolveKycRoute() {
      try {
        const response = await fetch("/api/kyc/status", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load your verification status.");
        }

        const data = (await response.json()) as StatusResponse;
        const destination = getDestination(data.status ?? "NOT_STARTED");

        if (active) {
          router.replace(destination);
        }
      } catch {
        if (active) {
          setMessage(
            "We could not load your verification status. Redirecting you to the first step…",
          );

          window.setTimeout(() => {
            if (active) {
              router.replace("/kyc/personal-information");
            }
          }, 1200);
        }
      }
    }

    void resolveKycRoute();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <KycLayout
      showBackButton={false}
      showSecurityIcon
      topBarTitle="KYC Verification"
      contentSize="small"
      contentClassName="py-12"
    >
      <div className="flex flex-col items-center text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-violet-50 text-violet-700">
          <ShieldCheck aria-hidden="true" className="size-8" />
        </span>

        <LoaderCircle
          aria-hidden="true"
          className="mt-6 size-6 animate-spin text-violet-700"
        />

        <h1 className="mt-5 text-[22px] font-extrabold tracking-[-0.03em] text-slate-950">
          Preparing your verification
        </h1>

        <p className="mt-2 max-w-md text-[12px] leading-5 text-slate-500">
          {message}
        </p>
      </div>
    </KycLayout>
  );
}

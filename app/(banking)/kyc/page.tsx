"use client";

import {
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useState,
} from "react";

import KycLayout from "@/components/kyc/kyc-layout";

type KycStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "MORE_INFORMATION_REQUIRED";

type KycStatusResponse = {
  success?: boolean;
  status?: KycStatus;
  data?: {
    status?: KycStatus;
  };
};

const DEFAULT_KYC_DESTINATION =
  "/kyc/personal-information";

const REDIRECT_DELAY_MS = 1_200;

function isKycStatus(
  value: unknown,
): value is KycStatus {
  return (
    value === "NOT_STARTED" ||
    value === "IN_PROGRESS" ||
    value === "SUBMITTED" ||
    value === "UNDER_REVIEW" ||
    value === "APPROVED" ||
    value === "REJECTED" ||
    value ===
      "MORE_INFORMATION_REQUIRED"
  );
}

function getKycStatus(
  response: KycStatusResponse,
): KycStatus {
  const status =
    response.data?.status ??
    response.status;

  return isKycStatus(status)
    ? status
    : "NOT_STARTED";
}

function getDestination(
  status: KycStatus,
): string {
  switch (status) {
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return "/kyc/pending";

    case "APPROVED":
      return "/kyc/verified";

    case "NOT_STARTED":
    case "IN_PROGRESS":
    case "REJECTED":
    case "MORE_INFORMATION_REQUIRED":
    default:
      return DEFAULT_KYC_DESTINATION;
  }
}

export default function KycPage() {
  const router = useRouter();

  const [message, setMessage] =
    useState(
      "Loading your verification status…",
    );

  useEffect(() => {
    let active = true;

    let redirectTimer:
      | number
      | undefined;

    async function resolveKycRoute(): Promise<void> {
      try {
        const response = await fetch(
          "/api/kyc/status",
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          },
        );

        if (!response.ok) {
          throw new Error(
            "Unable to load your verification status.",
          );
        }

        const contentType =
          response.headers.get(
            "content-type",
          ) ?? "";

        if (
          !contentType.includes(
            "application/json",
          )
        ) {
          throw new Error(
            "The verification service returned an invalid response.",
          );
        }

        const responseData =
          (await response.json()) as KycStatusResponse;

        const status =
          getKycStatus(responseData);

        const destination =
          getDestination(status);

        if (!active) {
          return;
        }

        router.replace(destination);
      } catch (error) {
        if (!active) {
          return;
        }

        console.error(
          "[KYC_STATUS_RESOLUTION_ERROR]",
          error,
        );

        setMessage(
          "We could not load your verification status. Redirecting you to the first step…",
        );

        redirectTimer =
          window.setTimeout(
            () => {
              if (!active) {
                return;
              }

              router.replace(
                DEFAULT_KYC_DESTINATION,
              );
            },
            REDIRECT_DELAY_MS,
          );
      }
    }

    void resolveKycRoute();

    return () => {
      active = false;

      if (
        redirectTimer !==
        undefined
      ) {
        window.clearTimeout(
          redirectTimer,
        );
      }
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
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex flex-col items-center text-center"
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-violet-50 text-violet-700">
          <ShieldCheck
            aria-hidden="true"
            className="size-8"
            strokeWidth={2}
          />
        </span>

        <LoaderCircle
          aria-hidden="true"
          className="mt-6 size-6 animate-spin text-violet-700"
          strokeWidth={2}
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
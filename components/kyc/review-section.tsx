"use client";

import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  FileText,
  IdCard,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MapPin,
  PencilLine,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import {
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export type KycReviewStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "MORE_INFORMATION_REQUIRED";

export type KycReviewPersonalInformation = {
  firstName: string;
  middleName?: string | null;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  countryOfResidence: string;
  city: string;
  postalCode: string;
  address: string;
  email?: string | null;
  phone?: string | null;
};

export type KycReviewDocument = {
  id?: string;
  type:
    | "PASSPORT"
    | "NATIONAL_ID"
    | "RESIDENCE_PERMIT"
    | "DRIVER_LICENSE";
  fileName: string;
  fileSize?: number | null;
  mimeType?: string | null;
  url?: string | null;
  status?: "UPLOADED" | "PENDING" | "APPROVED" | "REJECTED";
};

export type KycReviewSelfie = {
  id?: string;
  fileName: string;
  fileSize?: number | null;
  mimeType?: string | null;
  url?: string | null;
  status?: "UPLOADED" | "PENDING" | "APPROVED" | "REJECTED";
};

export type KycReviewData = {
  status?: KycReviewStatus;
  personalInformation: KycReviewPersonalInformation;
  document: KycReviewDocument;
  selfie: KycReviewSelfie;
};

export type ReviewSectionProps = {
  data: KycReviewData;
  submitEndpoint?: string;
  disabled?: boolean;
  submitLabel?: string;
  submittingLabel?: string;
  className?: string;
  personalInformationEditHref?: string;
  documentEditHref?: string;
  selfieEditHref?: string;
  requireConfirmation?: boolean;
  onSubmit?: (data: KycReviewData) => void | Promise<void>;
  onSuccess?: (data: KycReviewData) => void | Promise<void>;
};

type SubmitApiResponse = {
  message?: string;
  error?: string;
  application?: unknown;
};

function formatFileSize(bytes?: number | null): string {
  if (typeof bytes !== "number" || bytes < 0) {
    return "Unknown size";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kilobytes = bytes / 1024;

  if (kilobytes < 1024) {
    return `${kilobytes.toFixed(1)} KB`;
  }

  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

function formatDate(value: string): string {
  if (!value) {
    return "Not provided";
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getDocumentLabel(
  type: KycReviewDocument["type"],
): string {
  switch (type) {
    case "PASSPORT":
      return "Passport";
    case "NATIONAL_ID":
      return "National ID Card";
    case "RESIDENCE_PERMIT":
      return "Residence Permit";
    case "DRIVER_LICENSE":
      return "Driver License";
    default:
      return "Identity Document";
  }
}

function getFullName(
  information: KycReviewPersonalInformation,
): string {
  return [
    information.firstName,
    information.middleName,
    information.lastName,
  ]
    .filter(Boolean)
    .join(" ");
}

async function parseResponse(
  response: Response,
): Promise<SubmitApiResponse | null> {
  const contentType =
    response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  try {
    return (await response.json()) as SubmitApiResponse;
  } catch {
    return null;
  }
}

function ReviewCard({
  title,
  description,
  icon,
  editHref,
  children,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  editHref?: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-violet-50 text-violet-700">
            {icon}
          </span>

          <div className="min-w-0">
            <h2 className="text-[14px] font-extrabold tracking-[-0.02em] text-slate-950">
              {title}
            </h2>

            <p className="mt-0.5 text-[9px] leading-4 text-slate-500">
              {description}
            </p>
          </div>
        </div>

        {editHref ? (
          <Link
            href={editHref}
            className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-[12px] border border-slate-200 bg-white px-3 text-[9px] font-bold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40"
          >
            <PencilLine
              aria-hidden="true"
              className="size-3.5"
            />
            Edit
          </Link>
        ) : null}
      </div>

      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}

function ReviewRow({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string | null;
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 py-3 first:pt-0 last:border-b-0 last:pb-0">
      {icon ? (
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[11px] bg-slate-50 text-slate-500">
          {icon}
        </span>
      ) : null}

      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-[11px] font-bold leading-5 text-slate-900">
          {value?.trim() || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function VerificationBadge({
  label = "Ready",
}: {
  label?: string;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-bold text-emerald-700">
      <CheckCircle2
        aria-hidden="true"
        className="size-3"
      />
      {label}
    </span>
  );
}

function MediaPreview({
  src,
  alt,
  fallback,
}: {
  src?: string | null;
  alt: string;
  fallback: ReactNode;
}) {
  if (!src) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-[16px] border border-slate-200 bg-slate-50 text-slate-400">
        {fallback}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[16px] border border-slate-200 bg-slate-50">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="aspect-[16/10] w-full object-contain"
      />
    </div>
  );
}

export function ReviewSection({
  data,
  submitEndpoint = "/api/kyc/submit",
  disabled = false,
  submitLabel = "Submit for verification",
  submittingLabel = "Submitting securely…",
  className,
  personalInformationEditHref = "/kyc/personal-information",
  documentEditHref = "/kyc/documents",
  selfieEditHref = "/kyc/selfie",
  requireConfirmation = true,
  onSubmit,
  onSuccess,
}: ReviewSectionProps) {
  const [confirmed, setConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] =
    useState(false);
  const [error, setError] = useState<string | null>(
    null,
  );
  const [success, setSuccess] = useState<
    string | null
  >(null);

  const personalInformation = data.personalInformation;

  const fullAddress = useMemo(
    () =>
      [
        personalInformation.address,
        personalInformation.postalCode,
        personalInformation.city,
        personalInformation.countryOfResidence,
      ]
        .filter(Boolean)
        .join(", "),
    [personalInformation],
  );

  const isSubmissionDisabled =
    disabled ||
    isSubmitting ||
    (requireConfirmation && !confirmed);

  async function handleSubmit(): Promise<void> {
    if (isSubmissionDisabled) {
      return;
    }

    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      if (onSubmit) {
        await onSubmit(data);
      } else {
        const response = await fetch(submitEndpoint, {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            confirmation: true,
          }),
        });

        const result = await parseResponse(response);

        if (!response.ok) {
          throw new Error(
            result?.message ??
              result?.error ??
              "Unable to submit your verification.",
          );
        }
      }

      const successMessage =
        "Your identity verification has been submitted successfully.";

      setSuccess(successMessage);
      await onSuccess?.(data);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to submit your verification. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={cn("space-y-6", className)}>
      <div className="rounded-[18px] border border-violet-100 bg-violet-50/70 p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-violet-700 shadow-sm ring-1 ring-violet-100">
            <ShieldCheck
              aria-hidden="true"
              className="size-5"
            />
          </span>

          <div className="min-w-0">
            <h2 className="text-[12px] font-extrabold text-violet-950">
              Review before submitting
            </h2>

            <p className="mt-1 text-[9px] leading-4 text-violet-900/70">
              Make sure all information matches your identity document.
              Incorrect details may delay verification.
            </p>
          </div>
        </div>
      </div>

      <ReviewCard
        title="Personal information"
        description="Your legal identity and residential details."
        editHref={personalInformationEditHref}
        icon={
          <UserRound
            aria-hidden="true"
            className="size-[18px]"
          />
        }
      >
        <div className="grid gap-x-6 sm:grid-cols-2">
          <ReviewRow
            label="Full legal name"
            value={getFullName(personalInformation)}
            icon={
              <UserRound
                aria-hidden="true"
                className="size-4"
              />
            }
          />

          <ReviewRow
            label="Date of birth"
            value={formatDate(
              personalInformation.dateOfBirth,
            )}
            icon={
              <CalendarDays
                aria-hidden="true"
                className="size-4"
              />
            }
          />

          <ReviewRow
            label="Nationality"
            value={personalInformation.nationality}
          />

          <ReviewRow
            label="Country of residence"
            value={
              personalInformation.countryOfResidence
            }
            icon={
              <MapPin
                aria-hidden="true"
                className="size-4"
              />
            }
          />

          <ReviewRow
            label="Residential address"
            value={fullAddress}
            icon={
              <MapPin
                aria-hidden="true"
                className="size-4"
              />
            }
          />

          {personalInformation.email ? (
            <ReviewRow
              label="Email address"
              value={personalInformation.email}
              icon={
                <Mail
                  aria-hidden="true"
                  className="size-4"
                />
              }
            />
          ) : null}

          {personalInformation.phone ? (
            <ReviewRow
              label="Phone number"
              value={personalInformation.phone}
              icon={
                <Phone
                  aria-hidden="true"
                  className="size-4"
                />
              }
            />
          ) : null}
        </div>
      </ReviewCard>

      <ReviewCard
        title="Identity document"
        description="The identity document selected for verification."
        editHref={documentEditHref}
        icon={
          <IdCard
            aria-hidden="true"
            className="size-[18px]"
          />
        }
      >
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.8fr)]">
          <div className="space-y-1">
            <ReviewRow
              label="Document type"
              value={getDocumentLabel(
                data.document.type,
              )}
            />

            <ReviewRow
              label="File name"
              value={data.document.fileName}
              icon={
                <FileText
                  aria-hidden="true"
                  className="size-4"
                />
              }
            />

            <ReviewRow
              label="File size"
              value={formatFileSize(
                data.document.fileSize,
              )}
            />

            <div className="pt-3">
              <VerificationBadge label="Document uploaded" />
            </div>
          </div>

          <MediaPreview
            src={data.document.url}
            alt={`${getDocumentLabel(
              data.document.type,
            )} preview`}
            fallback={
              <FileText
                aria-hidden="true"
                className="size-10"
              />
            }
          />
        </div>
      </ReviewCard>

      <ReviewCard
        title="Selfie verification"
        description="Your selfie will be compared with your identity document."
        editHref={selfieEditHref}
        icon={
          <UserRound
            aria-hidden="true"
            className="size-[18px]"
          />
        }
      >
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.8fr)]">
          <div className="space-y-1">
            <ReviewRow
              label="File name"
              value={data.selfie.fileName}
            />

            <ReviewRow
              label="File size"
              value={formatFileSize(
                data.selfie.fileSize,
              )}
            />

            <div className="pt-3">
              <VerificationBadge label="Selfie uploaded" />
            </div>
          </div>

          <MediaPreview
            src={data.selfie.url}
            alt="Selfie preview"
            fallback={
              <UserRound
                aria-hidden="true"
                className="size-10"
              />
            }
          />
        </div>
      </ReviewCard>

      {requireConfirmation ? (
        <label
          className={cn(
            [
              "flex cursor-pointer items-start gap-3",
              "rounded-[18px] border p-4",
              "transition duration-200",
            ],
            confirmed
              ? "border-violet-200 bg-violet-50/70"
              : "border-slate-200 bg-white",
          )}
        >
          <input
            type="checkbox"
            checked={confirmed}
            disabled={disabled || isSubmitting}
            onChange={(event) =>
              setConfirmed(event.target.checked)
            }
            className="mt-0.5 size-[18px] shrink-0 rounded border-slate-300 accent-violet-600 focus:ring-violet-500 disabled:cursor-not-allowed"
          />

          <span className="min-w-0">
            <span className="block text-[11px] font-bold leading-5 text-slate-900">
              I confirm that all information is complete,
              accurate and belongs to me.
            </span>

            <span className="mt-0.5 block text-[9px] leading-4 text-slate-500">
              I understand that Novera may verify this
              information and request additional documents
              when required.
            </span>
          </span>
        </label>
      ) : null}

      <div className="rounded-[18px] border border-emerald-100 bg-emerald-50/70 p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <LockKeyhole
              aria-hidden="true"
              className="size-4"
            />
          </span>

          <div>
            <p className="text-[10px] font-bold text-emerald-950">
              Your information is protected
            </p>

            <p className="mt-1 text-[9px] leading-4 text-emerald-900/75">
              Your personal data and documents are used only
              for identity verification, fraud prevention,
              account security and regulatory compliance.
            </p>
          </div>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[16px] border border-red-200 bg-red-50 p-3.5 text-red-700"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />

          <p className="text-[10px] font-medium leading-4">
            {error}
          </p>
        </div>
      ) : null}

      {success ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-[16px] border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-700"
        >
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />

          <p className="text-[10px] font-medium leading-4">
            {success}
          </p>
        </div>
      ) : null}

      <button
        type="button"
        disabled={isSubmissionDisabled}
        onClick={() => {
          void handleSubmit();
        }}
        className={cn(
          [
            "inline-flex min-h-13 w-full",
            "items-center justify-center gap-2",
            "rounded-[16px] px-5",
            "text-[13px] font-bold text-white",
            "transition duration-200",
            "focus-visible:outline-none",
            "focus-visible:ring-2",
            "focus-visible:ring-violet-500",
            "focus-visible:ring-offset-2",
          ],
          isSubmissionDisabled
            ? "cursor-not-allowed bg-slate-300 shadow-none"
            : [
                "bg-gradient-to-r",
                "from-violet-700 via-indigo-600 to-blue-600",
                "shadow-[0_12px_30px_rgba(79,70,229,0.22)]",
                "hover:-translate-y-0.5",
                "hover:shadow-[0_16px_36px_rgba(79,70,229,0.28)]",
                "active:translate-y-0",
              ],
        )}
      >
        {isSubmitting ? (
          <>
            <LoaderCircle
              aria-hidden="true"
              className="size-[18px] animate-spin"
            />
            {submittingLabel}
          </>
        ) : (
          <>
            <Check
              aria-hidden="true"
              className="size-4"
            />
            {submitLabel}
            <ChevronRight
              aria-hidden="true"
              className="size-4"
            />
          </>
        )}
      </button>
    </div>
  );
}

export default ReviewSection;
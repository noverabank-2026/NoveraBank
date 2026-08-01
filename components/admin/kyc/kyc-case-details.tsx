import {
  CalendarDays,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import KycReviewActions from "@/components/admin/kyc/kyc-review-actions";
import KycStatusBadge from "@/components/admin/kyc/kyc-status-badge";
import type {
  AdminKycCaseDetails,
} from "@/lib/admin/kyc/types";

type KycCaseDetailsProps = {
  kycCase: AdminKycCaseDetails;
};

function formatDate(
  value: string | null,
): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Not available"}
      </p>
    </div>
  );
}

export default function KycCaseDetails({
  kycCase,
}: KycCaseDetailsProps) {
  const reviewLocked =
    kycCase.status === "VERIFIED" ||
    kycCase.status === "REJECTED";

  const selfie = kycCase.documents.find(
    (document) =>
      document.type === "SELFIE",
  );

  const identityDocuments =
    kycCase.documents.filter(
      (document) =>
        document.type !== "SELFIE",
    );

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <ShieldCheck
                  className="size-6"
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">
                  KYC case
                </p>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                  {kycCase.customer.fullName}
                </h1>
              </div>
            </div>

            <p className="mt-4 break-all text-sm text-slate-500">
              Reference: {kycCase.reference}
            </p>
          </div>

          <KycStatusBadge
            status={kycCase.status}
          />
        </div>

        <div className="mt-6">
          <KycReviewActions
            caseId={kycCase.id}
            disabled={reviewLocked}
          />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <UserRound
              className="size-5 text-violet-600"
              aria-hidden="true"
            />
            <h2 className="text-lg font-bold text-slate-950">
              Customer information
            </h2>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <DetailRow
              label="Full name"
              value={kycCase.customer.fullName}
            />
            <DetailRow
              label="Email"
              value={kycCase.customer.email}
            />
            <DetailRow
              label="Phone"
              value={kycCase.customer.phone}
            />
            <DetailRow
              label="Date of birth"
              value={formatDate(
                kycCase.customer.dateOfBirth,
              )}
            />
            <DetailRow
              label="Nationality"
              value={
                kycCase.customer
                  .nationalityCode
              }
            />
            <DetailRow
              label="Residence country"
              value={
                kycCase.customer
                  .residenceCountryCode
              }
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
              <Mail className="size-4 text-slate-400" />
              <span className="truncate text-sm text-slate-700">
                {kycCase.customer.email}
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
              <Phone className="size-4 text-slate-400" />
              <span className="truncate text-sm text-slate-700">
                {kycCase.customer.phone ||
                  "Not available"}
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
              <MapPin className="size-4 text-slate-400" />
              <span className="truncate text-sm text-slate-700">
                {kycCase.customer.address
                  ? `${kycCase.customer.address.city}, ${kycCase.customer.address.countryCode}`
                  : "Not available"}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <CalendarDays
              className="size-5 text-violet-600"
              aria-hidden="true"
            />
            <h2 className="text-lg font-bold text-slate-950">
              Review information
            </h2>
          </div>

          <div className="mt-5 grid gap-3">
            <DetailRow
              label="Submitted"
              value={formatDate(
                kycCase.submittedAt,
              )}
            />
            <DetailRow
              label="Reviewed"
              value={formatDate(
                kycCase.reviewedAt,
              )}
            />
            <DetailRow
              label="Verified"
              value={formatDate(
                kycCase.verifiedAt,
              )}
            />
            <DetailRow
              label="Risk level"
              value={kycCase.riskLevel}
            />
            <DetailRow
              label="KYC level"
              value={kycCase.level}
            />
            <DetailRow
              label="Review note"
              value={kycCase.reviewNotes}
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <FileText
            className="size-5 text-violet-600"
            aria-hidden="true"
          />
          <h2 className="text-lg font-bold text-slate-950">
            Identity documents
          </h2>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {identityDocuments.length > 0 ? (
            identityDocuments.map(
              (document) => (
                <article
                  key={document.id}
                  className="overflow-hidden rounded-3xl border border-slate-200"
                >
                  <div className="aspect-[4/3] bg-slate-100">
                    {document.signedUrl ? (
                      document.mimeType ===
                      "application/pdf" ? (
                        <iframe
                          src={document.signedUrl}
                          title={
                            document.fileName ??
                            "Identity document"
                          }
                          className="h-full w-full"
                        />
                      ) : (
                        <img
                          src={document.signedUrl}
                          alt={
                            document.fileName ??
                            "Identity document"
                          }
                          className="h-full w-full object-contain"
                        />
                      )
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-slate-500">
                        Document preview unavailable
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <p className="font-bold text-slate-950">
                      {document.type.replaceAll(
                        "_",
                        " ",
                      )}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {document.fileName ||
                        "Uploaded document"}
                    </p>
                  </div>
                </article>
              ),
            )
          ) : (
            <p className="text-sm text-slate-500">
              No identity document is available.
            </p>
          )}

          <article className="overflow-hidden rounded-3xl border border-slate-200">
            <div className="aspect-[4/3] bg-slate-100">
              {selfie?.signedUrl ? (
                <img
                  src={selfie.signedUrl}
                  alt="Customer selfie"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  Selfie preview unavailable
                </div>
              )}
            </div>

            <div className="p-4">
              <p className="font-bold text-slate-950">
                Selfie
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Compare this image with the identity document.
              </p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

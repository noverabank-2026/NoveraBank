"use client";

import Link from "next/link";
import {
  Building2,
  MapPin,
  Pencil,
} from "lucide-react";

import type {
  CustomerProfileDetails,
  ProfileAddress,
} from "@/lib/profile/types";

type AddressInformationProps = {
  primaryAddress: ProfileAddress | null;
  customerProfile?: CustomerProfileDetails | null;
  editHref?: string;
};

function buildAddress(
  primaryAddress: ProfileAddress | null,
  customerProfile?: CustomerProfileDetails | null,
): string[] {
  if (primaryAddress) {
    return [
      primaryAddress.line1,
      primaryAddress.line2,
      [
        primaryAddress.postalCode,
        primaryAddress.city,
      ]
        .filter(Boolean)
        .join(" "),
      primaryAddress.stateRegion,
      primaryAddress.countryCode,
    ].filter((value): value is string => Boolean(value));
  }

  return [
    customerProfile?.streetAddress ?? null,
    customerProfile?.addressLine2 ?? null,
    [
      customerProfile?.postalCode,
      customerProfile?.city,
    ]
      .filter(Boolean)
      .join(" "),
    customerProfile?.state ?? null,
    customerProfile?.residenceCountryCode ?? null,
  ].filter((value): value is string => Boolean(value));
}

export default function AddressInformation({
  primaryAddress,
  customerProfile,
  editHref = "/profile/edit-address",
}: AddressInformationProps) {
  const addressLines = buildAddress(
    primaryAddress,
    customerProfile,
  );

  return (
    <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Residential address
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your primary address for account and compliance records.
          </p>
        </div>

        <Link
          href={editHref}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
        >
          <Pencil className="size-4" aria-hidden="true" />
          Edit
        </Link>
      </div>

      <div className="mt-5 flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
          <MapPin className="size-5" aria-hidden="true" />
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-slate-900">
              {primaryAddress?.label ?? "Home address"}
            </p>

            {primaryAddress?.isVerified ? (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                Verified
              </span>
            ) : null}
          </div>

          {addressLines.length > 0 ? (
            <address className="mt-2 not-italic text-sm leading-6 text-slate-600">
              {addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          ) : (
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="size-4" aria-hidden="true" />
              No residential address has been added.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

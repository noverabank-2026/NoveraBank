"use client";

import {
  BriefcaseBusiness,
  CalendarDays,
  Globe2,
  UserRound,
} from "lucide-react";

import type {
  CustomerProfileDetails,
  ProfileIdentity,
} from "@/lib/profile/types";

type PersonalInformationProps = {
  identity: ProfileIdentity;
  customerProfile: CustomerProfileDetails | null;
};

function formatDate(value: string | null | undefined): string {
  if (!value) {
    return "Not provided";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
  }).format(date);
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UserRound;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
        <Icon className="size-4" aria-hidden="true" />
      </span>

      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-900">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function PersonalInformation({
  identity,
  customerProfile,
}: PersonalInformationProps) {
  return (
    <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-slate-950">
          Personal information
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Identity details linked to your Novera Bank account.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <InfoRow
          icon={UserRound}
          label="Full name"
          value={identity.fullName}
        />
        <InfoRow
          icon={CalendarDays}
          label="Date of birth"
          value={formatDate(customerProfile?.dateOfBirth)}
        />
        <InfoRow
          icon={Globe2}
          label="Nationality"
          value={customerProfile?.nationalityCode ?? "Not provided"}
        />
        <InfoRow
          icon={Globe2}
          label="Country of residence"
          value={
            customerProfile?.residenceCountryCode ??
            identity.countryCode
          }
        />
        <InfoRow
          icon={BriefcaseBusiness}
          label="Occupation"
          value={customerProfile?.occupation ?? "Not provided"}
        />
        <InfoRow
          icon={BriefcaseBusiness}
          label="Employer"
          value={customerProfile?.employerName ?? "Not provided"}
        />
      </div>
    </section>
  );
}

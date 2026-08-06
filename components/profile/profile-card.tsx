"use client";

import {
  BadgeCheck,
  Camera,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import type {
  ProfileIdentity,
  ProfileKycSummary,
} from "@/lib/profile/types";

type ProfileCardProps = {
  identity: ProfileIdentity;
  avatarUrl?: string | null;
  kyc?: ProfileKycSummary | null;
  onChangeAvatar?: () => void;
};

function getInitials(identity: ProfileIdentity): string {
  return `${identity.firstName.charAt(0)}${identity.lastName.charAt(0)}`
    .toUpperCase();
}

function getKycLabel(kyc?: ProfileKycSummary | null): string {
  if (!kyc) {
    return "Verification not started";
  }

  return kyc.status
    .toLowerCase()
    .split("_")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

export default function ProfileCard({
  identity,
  avatarUrl,
  kyc,
  onChangeAvatar,
}: ProfileCardProps) {
  const verified = kyc?.status === "VERIFIED";

  return (
    <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
      <div className="bg-gradient-to-br from-violet-700 via-indigo-600 to-blue-600 px-6 py-8 text-white sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`${identity.fullName} profile`}
                className="size-24 rounded-3xl border-4 border-white/30 object-cover shadow-lg"
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded-3xl border-4 border-white/30 bg-white/15 text-2xl font-bold shadow-lg backdrop-blur">
                {getInitials(identity)}
              </div>
            )}

            {onChangeAvatar ? (
              <button
                type="button"
                onClick={onChangeAvatar}
                aria-label="Change profile photo"
                className="absolute -bottom-2 -right-2 inline-flex size-10 items-center justify-center rounded-xl border-4 border-indigo-600 bg-white text-indigo-700 shadow-md transition hover:bg-slate-50"
              >
                <Camera className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">
                {identity.fullName}
              </h1>
              {identity.emailVerifiedAt ? (
                <BadgeCheck className="size-5 text-cyan-200" aria-label="Email verified" />
              ) : null}
            </div>

            <p className="mt-2 break-all text-sm text-white/80">
              {identity.email}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                <UserRound className="size-4" aria-hidden="true" />
                Customer account
              </span>

              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                {verified ? (
                  <ShieldCheck className="size-4 text-emerald-200" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="size-4 text-amber-200" aria-hidden="true" />
                )}
                {getKycLabel(kyc)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

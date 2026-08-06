"use client";

import Link from "next/link";
import {
  ChevronRight,
  Mail,
  UserRound,
} from "lucide-react";

import type {
  SettingsProfileSummary,
} from "@/lib/settings/types";

type SettingsProfileCardProps = {
  profile: SettingsProfileSummary;
};

function getInitials(profile: SettingsProfileSummary): string {
  return [profile.firstName, profile.lastName]
    .filter(Boolean)
    .map((value) => value.trim().charAt(0).toUpperCase())
    .join("")
    .slice(0, 2);
}

export default function SettingsProfileCard({
  profile,
}: SettingsProfileCardProps) {
  return (
    <Link
      href="/profile"
      className="group flex items-center gap-4 rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
    >
      {profile.avatarUrl ? (
        <img
          src={profile.avatarUrl}
          alt=""
          className="size-16 shrink-0 rounded-[20px] object-cover ring-1 ring-slate-200"
        />
      ) : (
        <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-[20px] bg-gradient-to-br from-violet-600 to-indigo-600 text-lg font-bold text-white">
          {getInitials(profile) || (
            <UserRound
              className="size-7"
              aria-hidden="true"
            />
          )}
        </span>
      )}

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-base font-bold text-slate-950">
          {profile.fullName}
        </h2>

        <p className="mt-1 flex items-center gap-2 truncate text-sm text-slate-500">
          <Mail
            className="size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">{profile.email}</span>
        </p>

        <span className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
          {profile.status}
        </span>
      </div>

      <ChevronRight
        className="size-5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
        aria-hidden="true"
      />
    </Link>
  );
}

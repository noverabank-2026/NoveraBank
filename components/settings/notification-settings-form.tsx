"use client";

import {
  BellOff,
} from "lucide-react";

import useNotificationSettings from "@/hooks/settings/use-notification-settings";

export default function NotificationSettingsForm() {
  const {
    available,
    error,
  } = useNotificationSettings();

  return (
    <section className="rounded-[24px] border border-slate-200 bg-white p-6 text-center shadow-sm">
      <span className="mx-auto inline-flex size-14 items-center justify-center rounded-[20px] bg-slate-100 text-slate-500">
        <BellOff
          className="size-6"
          aria-hidden="true"
        />
      </span>

      <h2 className="mt-4 text-lg font-bold text-slate-950">
        Notification preferences
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {available
          ? "Manage your notification preferences."
          : "Notification preferences are not available yet."}
      </p>

      {error ? (
        <p className="mt-3 text-xs font-medium text-slate-400">
          {error}
        </p>
      ) : null}
    </section>
  );
}

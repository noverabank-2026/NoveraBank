"use client";

import {
  Clock3,
} from "lucide-react";

import {
  SETTINGS_TIMEZONES,
} from "@/lib/settings/constants";

type TimezoneSelectProps = {
  value: string;
  disabled?: boolean;
  error?: string;
  onChange: (value: string) => void;
};

export default function TimezoneSelect({
  value,
  disabled = false,
  error,
  onChange,
}: TimezoneSelectProps) {
  return (
    <div>
      <label
        htmlFor="settings-timezone"
        className="text-sm font-semibold text-slate-800"
      >
        Timezone
      </label>

      <div className="relative mt-2">
        <Clock3
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-violet-600"
          aria-hidden="true"
        />

        <select
          id="settings-timezone"
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? "settings-timezone-error" : undefined
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={[
            "min-h-12 w-full appearance-none rounded-2xl border bg-white pl-11 pr-10 text-sm font-medium text-slate-900 outline-none transition focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-100",
            error
              ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
              : "border-slate-200 focus:border-violet-500 focus:ring-violet-100",
          ].join(" ")}
        >
          {SETTINGS_TIMEZONES.map((timezone) => (
            <option
              key={timezone}
              value={timezone}
            >
              {timezone}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p
          id="settings-timezone-error"
          role="alert"
          className="mt-2 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

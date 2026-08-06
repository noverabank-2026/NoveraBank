"use client";

import {
  Languages,
} from "lucide-react";

import {
  SETTINGS_SUPPORTED_LANGUAGES,
} from "@/lib/settings/constants";
import type {
  SettingsLanguageCode,
} from "@/lib/settings/types";

type LanguageSelectProps = {
  value: SettingsLanguageCode;
  disabled?: boolean;
  error?: string;
  onChange: (value: SettingsLanguageCode) => void;
};

export default function LanguageSelect({
  value,
  disabled = false,
  error,
  onChange,
}: LanguageSelectProps) {
  return (
    <div>
      <label
        htmlFor="settings-language"
        className="text-sm font-semibold text-slate-800"
      >
        Language
      </label>

      <div className="relative mt-2">
        <Languages
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-violet-600"
          aria-hidden="true"
        />

        <select
          id="settings-language"
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? "settings-language-error" : undefined
          }
          onChange={(event) =>
            onChange(event.target.value as SettingsLanguageCode)
          }
          className={[
            "min-h-12 w-full appearance-none rounded-2xl border bg-white pl-11 pr-10 text-sm font-medium text-slate-900 outline-none transition focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-100",
            error
              ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
              : "border-slate-200 focus:border-violet-500 focus:ring-violet-100",
          ].join(" ")}
        >
          {SETTINGS_SUPPORTED_LANGUAGES.map((language) => (
            <option
              key={language.code}
              value={language.code}
            >
              {language.label}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-2 text-xs leading-5 text-slate-500">
        Novera Bank currently supports English only.
      </p>

      {error ? (
        <p
          id="settings-language-error"
          role="alert"
          className="mt-2 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

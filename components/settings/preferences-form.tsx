"use client";

import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Save,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";

import LanguageSelect from "@/components/settings/language-select";
import TimezoneSelect from "@/components/settings/timezone-select";
import useUpdatePreferences from "@/hooks/settings/use-update-preferences";
import type {
  SettingsPreferences,
  SettingsLanguageCode,
} from "@/lib/settings/types";

type PreferencesFormProps = {
  initialPreferences: SettingsPreferences;
  onUpdated?: (preferences: SettingsPreferences) => void;
};

export default function PreferencesForm({
  initialPreferences,
  onUpdated,
}: PreferencesFormProps) {
  const [preferredLanguage, setPreferredLanguage] =
    useState<SettingsLanguageCode>("en");
  const [timezone, setTimezone] = useState(
    initialPreferences.timezone,
  );

  const {
    updatePreferences,
    submitting,
    result,
    error,
    fieldErrors,
    reset,
  } = useUpdatePreferences({
    onSuccess: (response) => {
      onUpdated?.(response.preferences);
    },
  });

  useEffect(() => {
    setPreferredLanguage(
      initialPreferences.preferredLanguage as SettingsLanguageCode,
    );
    setTimezone(initialPreferences.timezone);
  }, [initialPreferences]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    reset();

    await updatePreferences({
      preferredLanguage,
      timezone,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-950">
          Application preferences
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          Choose your language and timezone.
        </p>
      </div>

      <div className="mt-6 space-y-5">
        <LanguageSelect
          value={preferredLanguage}
          disabled={submitting}
          error={fieldErrors.preferredLanguage?.[0]}
          onChange={setPreferredLanguage}
        />

        <TimezoneSelect
          value={timezone}
          disabled={submitting}
          error={fieldErrors.timezone?.[0]}
          onChange={setTimezone}
        />

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {error}
          </div>
        ) : null}

        {result ? (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {result.message}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
              Saving...
            </>
          ) : (
            <>
              <Save
                className="size-4"
                aria-hidden="true"
              />
              Save preferences
            </>
          )}
        </button>
      </div>
    </form>
  );
}

"use client";

import {
  LOAN_MAX_PURPOSE_LENGTH,
} from "@/lib/loans/constants";

type PurposeFieldProps = {
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export default function PurposeField({
  value,
  error,
  disabled = false,
  onChange,
}: PurposeFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Loan purpose
      </span>

      <textarea
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value.slice(
              0,
              LOAN_MAX_PURPOSE_LENGTH,
            ),
          )
        }
        disabled={disabled}
        rows={4}
        maxLength={LOAN_MAX_PURPOSE_LENGTH}
        placeholder="Tell us how you plan to use this loan."
        aria-invalid={Boolean(error)}
        className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
      />

      <div className="mt-1.5 flex items-start justify-between gap-3">
        {error ? (
          <span className="text-xs font-semibold text-red-600">
            {error}
          </span>
        ) : (
          <span className="text-xs text-slate-500">
            Provide a clear and accurate description.
          </span>
        )}

        <span className="shrink-0 text-xs text-slate-400">
          {value.length}/{LOAN_MAX_PURPOSE_LENGTH}
        </span>
      </div>
    </label>
  );
}

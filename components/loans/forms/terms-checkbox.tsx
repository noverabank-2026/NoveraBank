"use client";

import Link from "next/link";

type TermsCheckboxProps = {
  checked: boolean;
  error?: string;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

export default function TermsCheckbox({
  checked,
  error,
  disabled = false,
  onChange,
}: TermsCheckboxProps) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) =>
            onChange(event.target.checked)
          }
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className="mt-0.5 size-5 shrink-0 rounded border-slate-300 text-violet-600 focus:ring-violet-500 disabled:cursor-not-allowed"
        />

        <span className="text-sm leading-6 text-slate-600">
          I confirm that the information provided is accurate and agree to the{" "}
          <Link
            href="/terms"
            className="font-bold text-violet-700 underline-offset-2 hover:underline"
          >
            Terms & Conditions
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="font-bold text-violet-700 underline-offset-2 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      {error ? (
        <span className="mt-1.5 block text-xs font-semibold text-red-600">
          {error}
        </span>
      ) : null}
    </div>
  );
}

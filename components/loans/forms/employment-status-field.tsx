"use client";

import {
  LOAN_EMPLOYMENT_STATUSES,
} from "@/lib/loans/constants";

export type LoanEmploymentStatus =
  (typeof LOAN_EMPLOYMENT_STATUSES)[number];

type EmploymentStatusFieldProps = {
  value: LoanEmploymentStatus | "";
  error?: string;
  disabled?: boolean;
  onChange: (
    value: LoanEmploymentStatus,
  ) => void;
};

function formatEmploymentStatus(
  value: LoanEmploymentStatus,
): string {
  return value
    .toLowerCase()
    .split("_")
    .map(
      (part) =>
        part.charAt(0).toUpperCase() +
        part.slice(1),
    )
    .join(" ");
}

export default function EmploymentStatusField({
  value,
  error,
  disabled = false,
  onChange,
}: EmploymentStatusFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Employment status
      </span>

      <select
        value={value}
        onChange={(event) =>
          onChange(
            event.target
              .value as LoanEmploymentStatus,
          )
        }
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-950 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
      >
        <option value="">
          Select employment status
        </option>

        {LOAN_EMPLOYMENT_STATUSES.map(
          (status) => (
            <option
              key={status}
              value={status}
            >
              {formatEmploymentStatus(
                status,
              )}
            </option>
          ),
        )}
      </select>

      {error ? (
        <span className="mt-1.5 block text-xs font-semibold text-red-600">
          {error}
        </span>
      ) : null}
    </label>
  );
}

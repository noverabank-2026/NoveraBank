"use client";

type RepaymentDateFieldProps = {
  value: number | null;
  error?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
};

const REPAYMENT_DAYS = Array.from(
  { length: 28 },
  (_, index) => index + 1,
);

function ordinal(day: number): string {
  const remainder100 = day % 100;

  if (
    remainder100 >= 11 &&
    remainder100 <= 13
  ) {
    return `${day}th`;
  }

  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export default function RepaymentDateField({
  value,
  error,
  disabled = false,
  onChange,
}: RepaymentDateFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Preferred repayment date
      </span>

      <select
        value={value ?? ""}
        onChange={(event) =>
          onChange(
            Number(event.target.value),
          )
        }
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-950 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
      >
        <option value="">
          Select a day
        </option>

        {REPAYMENT_DAYS.map((day) => (
          <option key={day} value={day}>
            {ordinal(day)} of each month
          </option>
        ))}
      </select>

      {error ? (
        <span className="mt-1.5 block text-xs font-semibold text-red-600">
          {error}
        </span>
      ) : (
        <span className="mt-1.5 block text-xs text-slate-500">
          Available days are limited to 1–28.
        </span>
      )}
    </label>
  );
}

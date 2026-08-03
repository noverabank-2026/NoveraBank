"use client";

type PhoneFieldProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
};

export default function PhoneField({
  value,
  onChange,
  error,
  disabled = false,
}: PhoneFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Phone number
      </span>
      <input
        type="tel"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        autoComplete="tel"
        placeholder="+49 151 23456789"
        className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
      />
      {error ? (
        <span className="mt-1 block text-xs font-medium text-red-600">
          {error}
        </span>
      ) : null}
    </label>
  );
}

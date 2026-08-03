"use client";

type DestinationNicknameFieldProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
};

export default function DestinationNicknameField({
  value,
  onChange,
  error,
  disabled = false,
}: DestinationNicknameFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Nickname
      </span>
      <span className="ml-1 text-xs text-slate-400">(optional)</span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder="My main bank account"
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

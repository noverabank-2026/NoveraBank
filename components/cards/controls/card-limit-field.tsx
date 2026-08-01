type CardLimitFieldProps = Readonly<{
  id: string;
  label: string;
  description?: string;
  value: string;
  currency: string;
  error?: string | null;
  disabled?: boolean;
  onChange: (value: string) => void;
}>;

export default function CardLimitField({
  id,
  label,
  description,
  value,
  currency,
  error,
  disabled = false,
  onChange,
}: CardLimitFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-bold text-slate-900"
      >
        {label}
      </label>

      {description ? (
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      ) : null}

      <div className="relative mt-3">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : undefined
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={[
            "min-h-14 w-full rounded-2xl border bg-white px-4 pr-16 text-base font-bold text-slate-950 outline-none transition",
            error
              ? "border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              : "border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-100",
            disabled
              ? "cursor-not-allowed bg-slate-100 text-slate-400"
              : "",
          ].join(" ")}
        />

        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-bold text-slate-400">
          {currency}
        </span>
      </div>

      {error ? (
        <p
          id={`${id}-error`}
          className="mt-2 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

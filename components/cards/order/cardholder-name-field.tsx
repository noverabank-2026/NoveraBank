"use client";

type CardholderNameFieldProps = Readonly<{
  value: string;
  error?: string | null;
  disabled?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
}>;

export default function CardholderNameField({
  value,
  error,
  disabled = false,
  onChange,
  onBlur,
}: CardholderNameFieldProps) {
  return (
    <div>
      <label
        htmlFor="cardholder-name"
        className="block text-sm font-bold text-slate-900"
      >
        Name on card
      </label>

      <p className="mt-1 text-xs leading-5 text-slate-500">
        Enter the name exactly as it should appear on your physical card.
      </p>

      <input
        id="cardholder-name"
        type="text"
        value={value}
        disabled={disabled}
        maxLength={160}
        autoComplete="name"
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? "cardholder-name-error" : undefined
        }
        onBlur={onBlur}
        onChange={(event) =>
          onChange(
            event.target.value
              .replace(/[^a-zA-ZÀ-ÿ' -]/g, "")
              .slice(0, 160),
          )
        }
        placeholder="ALEX JOHNSON"
        className={[
          "mt-3 min-h-14 w-full rounded-2xl border bg-white px-4 text-base font-bold uppercase tracking-wide text-slate-950 outline-none transition",
          error
            ? "border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            : "border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-100",
          disabled
            ? "cursor-not-allowed bg-slate-100 text-slate-400"
            : "",
        ].join(" ")}
      />

      {error ? (
        <p
          id="cardholder-name-error"
          className="mt-2 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

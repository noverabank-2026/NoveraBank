import CurrencyDisplay from "@/components/add-money/currency-display";

type AmountInputProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  disabled?: boolean;
};

export default function AmountInput({
  value,
  onChange,
  error = null,
  disabled = false,
}: AmountInputProps) {
  return (
    <label className="block">
      <span className="text-sm font-black text-slate-950">
        Enter Amount
      </span>

      <div
        className={[
          "mt-2 flex min-h-16 items-center gap-3 rounded-[20px] border bg-white px-4",
          error
            ? "border-red-300"
            : "border-slate-200",
        ].join(" ")}
      >
        <span className="text-2xl font-black text-slate-950">
          €
        </span>

        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          disabled={disabled}
          onChange={(event) =>
            onChange(
              event.target.value.replace(
                /[^0-9.,]/g,
                "",
              ),
            )
          }
          placeholder="0.00"
          aria-invalid={Boolean(error)}
          className="min-w-0 flex-1 bg-transparent text-2xl font-black text-slate-950 outline-none placeholder:text-slate-300 disabled:cursor-not-allowed"
        />

        <CurrencyDisplay />
      </div>

      {error ? (
        <p className="mt-2 text-xs font-semibold text-red-600">
          {error}
        </p>
      ) : null}
    </label>
  );
}

"use client";

type QuickAmountsProps = Readonly<{
  values: readonly number[];
  selectedAmount: string;
  currency: string;
  onSelect: (value: string) => void;
  onOther: () => void;
}>;

export default function QuickAmounts({
  values,
  selectedAmount,
  currency,
  onSelect,
  onOther,
}: QuickAmountsProps) {
  const selectedNumber = Number(selectedAmount);

  return (
    <div className="grid grid-cols-5 gap-2">
      {values.map((value) => {
        const selected = selectedNumber === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => onSelect(String(value))}
            className={[
              "min-h-12 rounded-2xl px-2 text-sm font-semibold transition",
              selected
                ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200",
            ].join(" ")}
          >
            {currency === "EUR" ? "€" : currency} {value}
          </button>
        );
      })}

      <button
        type="button"
        onClick={onOther}
        className="min-h-12 rounded-2xl bg-slate-100 px-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-200"
      >
        Other
      </button>
    </div>
  );
}

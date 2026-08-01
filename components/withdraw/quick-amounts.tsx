"use client";

type QuickAmountsProps = {
  currencySymbol?: string;
  value: string;
  amounts?: number[];
  onChange: (value: string) => void;
};

export default function QuickAmounts({
  currencySymbol = "€",
  value,
  amounts = [50, 100, 250, 500],
  onChange,
}: QuickAmountsProps) {
  const numericValue = Number(value);

  return (
    <section>
      <h2 className="text-base font-bold text-slate-950">
        Quick Amount
      </h2>

      <div className="mt-3 grid grid-cols-5 gap-2">
        {amounts.map((amount) => {
          const active = numericValue === amount;

          return (
            <button
              key={amount}
              type="button"
              onClick={() => onChange(String(amount))}
              className={[
                "min-h-12 rounded-2xl px-2 text-sm font-semibold transition",
                active
                  ? "bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-lg shadow-violet-200"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100",
              ].join(" ")}
            >
              {currencySymbol}
              {amount}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onChange("")}
          className="min-h-12 rounded-2xl bg-slate-50 px-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          Other
        </button>
      </div>
    </section>
  );
}

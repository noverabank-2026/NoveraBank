import { ChevronDown } from "lucide-react";

type CurrencySelectorProps = {
  value: string;
  currencies?: string[];
  onChange?: (currency: string) => void;
  disabled?: boolean;
};

export default function CurrencySelector({
  value,
  currencies = [value],
  onChange,
  disabled = false,
}: CurrencySelectorProps) {
  return (
    <label className="relative shrink-0">
      <span className="sr-only">Currency</span>
      <select
        value={value}
        disabled={disabled || currencies.length <= 1}
        onChange={(event) => onChange?.(event.target.value)}
        className="h-12 appearance-none rounded-xl border-0 bg-slate-50 pl-4 pr-10 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-100"
      >
        {currencies.map((currency) => (
          <option key={currency} value={currency}>
            {currency}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
    </label>
  );
}

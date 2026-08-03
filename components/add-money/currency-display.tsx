type CurrencyDisplayProps = {
  currency?: "EUR";
};

export default function CurrencyDisplay({
  currency = "EUR",
}: CurrencyDisplayProps) {
  return (
    <div
      aria-label="Deposit currency"
      className="inline-flex min-h-10 items-center rounded-xl bg-slate-100 px-3 text-sm font-black text-slate-700"
    >
      {currency}
    </div>
  );
}

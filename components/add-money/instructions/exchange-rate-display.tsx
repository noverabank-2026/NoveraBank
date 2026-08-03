type ExchangeRateDisplayProps = {
  rate: number;
};

export default function ExchangeRateDisplay({
  rate,
}: ExchangeRateDisplayProps) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-semibold text-slate-500">
        Exchange Rate
      </p>
      <p className="mt-1 text-sm font-black text-slate-950">
        1 EUR = {rate.toFixed(6)} USDT
      </p>
    </div>
  );
}

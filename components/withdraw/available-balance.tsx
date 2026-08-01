type AvailableBalanceProps = {
  amount: string;
  currency: string;
  label?: string;
};

export default function AvailableBalance({
  amount,
  currency,
  label = "Available Balance",
}: AvailableBalanceProps) {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

  return (
    <div>
      <p className="text-sm text-white/80">{label}</p>
      <p className="mt-1 text-xl font-bold text-white">
        {formatted}
      </p>
    </div>
  );
}

type AmountInWordsProps = {
  amount: number;
};

function formatAmount(
  amount: number,
): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return "Enter an amount in EUR";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export default function AmountInWords({
  amount,
}: AmountInWordsProps) {
  return (
    <p className="mt-2 text-xs text-slate-500">
      {formatAmount(amount)}
    </p>
  );
}

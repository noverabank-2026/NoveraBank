type AmountInWordsProps = {
  amount: string;
  currency: string;
};

export default function AmountInWords({
  amount,
  currency,
}: AmountInWordsProps) {
  const numeric = Number(amount);

  const text =
    Number.isFinite(numeric) && numeric > 0
      ? `${new Intl.NumberFormat("en-US", {
          style: "currency",
          currency,
        }).format(numeric)} withdrawal`
      : "Enter the amount you want to withdraw";

  return (
    <p className="px-4 text-sm text-slate-500">{text}</p>
  );
}

type BankCardNumberProps = Readonly<{
  maskedNumber: string;
  className?: string;
}>;

export default function BankCardNumber({
  maskedNumber,
  className = "",
}: BankCardNumberProps) {
  return (
    <p
      className={`font-mono text-lg font-semibold tracking-[0.18em] text-white ${className}`}
      aria-label={`Card number ${maskedNumber}`}
    >
      {maskedNumber}
    </p>
  );
}

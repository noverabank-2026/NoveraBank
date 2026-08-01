type BankCardChipProps = Readonly<{
  className?: string;
}>;

export default function BankCardChip({
  className = "",
}: BankCardChipProps) {
  return (
    <span
      aria-hidden="true"
      className={`relative block h-8 w-11 overflow-hidden rounded-md bg-gradient-to-br from-amber-100 via-yellow-300 to-amber-500 shadow-inner ${className}`}
    >
      <span className="absolute inset-y-0 left-1/3 w-px bg-amber-700/30" />
      <span className="absolute inset-y-0 right-1/3 w-px bg-amber-700/30" />
      <span className="absolute inset-x-0 top-1/3 h-px bg-amber-700/30" />
      <span className="absolute inset-x-0 bottom-1/3 h-px bg-amber-700/30" />
    </span>
  );
}

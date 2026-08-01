type BankCardContactlessProps = Readonly<{
  className?: string;
}>;

export default function BankCardContactless({
  className = "",
}: BankCardContactlessProps) {
  return (
    <span
      aria-label="Contactless enabled"
      className={`inline-flex items-center ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-7"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M7.5 7.5a6.36 6.36 0 0 1 0 9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M11 5a9.9 9.9 0 0 1 0 14"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M14.5 2.5a13.45 13.45 0 0 1 0 19"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

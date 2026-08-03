"use client";

export type LoanTabValue =
  | "ALL"
  | "ACTIVE"
  | "PENDING"
  | "COMPLETED";

type LoanTabButtonProps = {
  value: LoanTabValue;
  label: string;
  selected: boolean;
  count?: number;
  onSelect: (value: LoanTabValue) => void;
};

export default function LoanTabButton({
  value,
  label,
  selected,
  count,
  onSelect,
}: LoanTabButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={() => onSelect(value)}
      className={[
        "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2",
        selected
          ? "bg-violet-600 text-white shadow-sm"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200",
      ].join(" ")}
    >
      {label}

      {typeof count === "number" ? (
        <span
          className={[
            "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-black leading-5",
            selected
              ? "bg-white/20 text-white"
              : "bg-white text-slate-600",
          ].join(" ")}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}

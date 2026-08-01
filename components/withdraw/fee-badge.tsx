type FeeBadgeProps = {
  fixedFee: string;
  percentageFee: string;
  currency: string | null;
};

export default function FeeBadge({
  fixedFee,
  percentageFee,
  currency,
}: FeeBadgeProps) {
  const fixed = Number(fixedFee) || 0;
  const percentage = Number(percentageFee) || 0;

  let label = "Free";

  if (fixed > 0 && percentage > 0) {
    label = `${fixed.toFixed(2)} ${currency ?? ""} + ${(
      percentage * 100
    ).toFixed(1)}%`;
  } else if (fixed > 0) {
    label = `${fixed.toFixed(2)} ${currency ?? ""}`;
  } else if (percentage > 0) {
    label = `${(percentage * 100).toFixed(1)}% Fee`;
  }

  return (
    <span
      className={[
        "shrink-0 text-xs font-semibold",
        fixed === 0 && percentage === 0
          ? "text-emerald-600"
          : "text-slate-600",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

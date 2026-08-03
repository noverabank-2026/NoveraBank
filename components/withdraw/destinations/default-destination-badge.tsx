import { Star } from "lucide-react";

type DefaultDestinationBadgeProps = {
  compact?: boolean;
};

export default function DefaultDestinationBadge({
  compact = false,
}: DefaultDestinationBadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full bg-amber-50 font-semibold text-amber-700 ring-1 ring-inset ring-amber-200",
        compact
          ? "px-2 py-0.5 text-[10px]"
          : "px-2.5 py-1 text-xs",
      ].join(" ")}
    >
      <Star
        className={compact ? "size-3" : "size-3.5"}
        aria-hidden="true"
      />
      Default
    </span>
  );
}

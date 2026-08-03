import { CircleCheck, CircleX } from "lucide-react";

type DestinationStatusBadgeProps = {
  active: boolean;
};

export default function DestinationStatusBadge({
  active,
}: DestinationStatusBadgeProps) {
  const Icon = active ? CircleCheck : CircleX;

  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        active
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
          : "bg-red-50 text-red-700 ring-red-200",
      ].join(" ")}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

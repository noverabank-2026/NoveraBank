import { BadgeCheck } from "lucide-react";

type VerifiedDestinationBadgeProps = {
  verified: boolean;
};

export default function VerifiedDestinationBadge({
  verified,
}: VerifiedDestinationBadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        verified
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
          : "bg-slate-50 text-slate-600 ring-slate-200",
      ].join(" ")}
    >
      <BadgeCheck className="size-3.5" aria-hidden="true" />
      {verified ? "Verified" : "Not verified"}
    </span>
  );
}

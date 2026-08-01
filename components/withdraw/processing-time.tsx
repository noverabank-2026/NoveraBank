import { Clock3 } from "lucide-react";

type ProcessingTimeProps = {
  description: string;
  compact?: boolean;
};

export default function ProcessingTime({
  description,
  compact = false,
}: ProcessingTimeProps) {
  return (
    <div
      className={[
        "flex items-start gap-3 rounded-2xl bg-emerald-50",
        compact ? "p-4" : "p-5",
      ].join(" ")}
    >
      <Clock3 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
      <div>
        <p className="font-bold text-slate-950">
          Processing Time
        </p>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          {description}
        </p>
      </div>
    </div>
  );
}

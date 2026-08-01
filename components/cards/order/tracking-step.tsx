import {
  Check,
  Circle,
} from "lucide-react";

export type TrackingStepData = {
  id: string;
  title: string;
  description: string;
  date?: string | null;
  completed: boolean;
  active: boolean;
};

type TrackingStepProps = Readonly<{
  step: TrackingStepData;
  last?: boolean;
}>;

export default function TrackingStep({
  step,
  last = false,
}: TrackingStepProps) {
  return (
    <li className="relative flex gap-4">
      {!last ? (
        <span
          aria-hidden="true"
          className={[
            "absolute left-[17px] top-9 h-[calc(100%-1rem)] w-0.5",
            step.completed
              ? "bg-emerald-400"
              : "bg-slate-200",
          ].join(" ")}
        />
      ) : null}

      <span
        className={[
          "relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2",
          step.completed
            ? "border-emerald-500 bg-emerald-500 text-white"
            : step.active
              ? "border-violet-500 bg-violet-50 text-violet-600"
              : "border-slate-300 bg-white text-slate-300",
        ].join(" ")}
      >
        {step.completed ? (
          <Check
            className="size-4"
            aria-hidden="true"
          />
        ) : (
          <Circle
            className="size-3"
            aria-hidden="true"
          />
        )}
      </span>

      <div className="min-w-0 pb-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-950">
            {step.title}
          </h3>

          {step.date ? (
            <span className="text-xs text-slate-400">
              {step.date}
            </span>
          ) : null}
        </div>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {step.description}
        </p>
      </div>
    </li>
  );
}

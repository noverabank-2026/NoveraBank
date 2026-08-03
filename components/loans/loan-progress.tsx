type LoanProgressProps = {
  value: number;
  label?: string;
  showPercentage?: boolean;
};

function normalizeProgress(
  value: number,
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(0, value),
  );
}

export default function LoanProgress({
  value,
  label = "Repayment progress",
  showPercentage = true,
}: LoanProgressProps) {
  const progress =
    normalizeProgress(value);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-slate-500">
          {label}
        </p>

        {showPercentage ? (
          <p className="text-xs font-black text-slate-700">
            {progress.toFixed(0)}%
          </p>
        ) : null}
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(
          progress,
        )}
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-[width] duration-500"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>
    </div>
  );
}

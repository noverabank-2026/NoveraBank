type LoadingStateProps = {
  cardCount?: number;
  showSummary?: boolean;
};

export default function LoadingState({
  cardCount = 3,
  showSummary = true,
}: LoadingStateProps) {
  const safeCardCount = Math.max(
    1,
    Math.min(8, cardCount),
  );

  return (
    <div
      aria-label="Loading loans"
      aria-busy="true"
      className="space-y-4"
    >
      {showSummary ? (
        <div className="animate-pulse rounded-[28px] bg-slate-200 p-5">
          <div className="h-3 w-28 rounded bg-slate-300" />
          <div className="mt-3 h-8 w-48 rounded bg-slate-300" />

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="h-20 rounded-2xl bg-slate-300" />
            <div className="h-20 rounded-2xl bg-slate-300" />
          </div>

          <div className="mt-3 h-24 rounded-2xl bg-slate-300" />
          <div className="mt-5 h-12 rounded-2xl bg-slate-300" />
        </div>
      ) : null}

      {Array.from({
        length: safeCardCount,
      }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-[24px] border border-slate-200 bg-white p-4"
        >
          <div className="flex items-start gap-3">
            <div className="size-12 rounded-2xl bg-slate-200" />

            <div className="min-w-0 flex-1">
              <div className="h-4 w-32 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-24 rounded bg-slate-100" />
            </div>

            <div className="h-7 w-20 rounded-full bg-slate-100" />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="h-16 rounded-2xl bg-slate-100" />
            <div className="h-16 rounded-2xl bg-slate-100" />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="h-12 rounded-2xl bg-slate-100" />
            <div className="h-12 rounded-2xl bg-slate-100" />
          </div>

          <div className="mt-5 h-2.5 rounded-full bg-slate-100" />
          <div className="mt-5 h-11 rounded-2xl bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export default function DestinationLoading() {
  return (
    <div className="space-y-3" aria-label="Loading destinations">
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div className="size-12 rounded-2xl bg-slate-200" />
          <div className="min-w-0 flex-1">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-48 max-w-full rounded bg-slate-100" />
            <div className="mt-3 h-6 w-20 rounded-full bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

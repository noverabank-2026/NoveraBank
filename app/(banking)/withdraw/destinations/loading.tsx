export default function WithdrawDestinationsLoading() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 py-6">
      <div className="animate-pulse">
        <div className="h-6 w-48 rounded bg-slate-200" />
        <div className="mt-3 h-4 w-72 max-w-full rounded bg-slate-100" />

        <div className="mt-8 space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="size-12 rounded-2xl bg-slate-200" />
              <div className="min-w-0 flex-1">
                <div className="h-4 w-32 rounded bg-slate-200" />
                <div className="mt-2 h-3 w-48 max-w-full rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

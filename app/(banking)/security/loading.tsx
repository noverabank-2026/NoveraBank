export default function SecurityLoading() {
  return (
    <main className="min-h-full bg-slate-50 px-4 py-5 pb-28">
      <div className="mx-auto max-w-4xl animate-pulse space-y-6">
        <div className="h-36 rounded-3xl bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-3xl bg-white p-5 shadow-sm"
            >
              <div className="h-12 w-12 rounded-2xl bg-slate-200" />
              <div className="mt-4 h-5 w-40 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

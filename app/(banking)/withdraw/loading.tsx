export default function WithdrawLoading() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] animate-pulse bg-white px-5 pb-28 pt-5">
      <div className="mx-auto h-8 w-48 rounded-lg bg-slate-200" />
      <div className="mx-auto mt-3 h-4 w-64 rounded bg-slate-100" />

      <div className="mt-7 h-56 rounded-[24px] bg-gradient-to-br from-violet-200 to-blue-200" />

      <div className="mt-7 h-5 w-32 rounded bg-slate-200" />
      <div className="mt-3 h-24 rounded-2xl bg-slate-100" />

      <div className="mt-7 h-5 w-28 rounded bg-slate-200" />
      <div className="mt-3 grid grid-cols-5 gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-12 rounded-2xl bg-slate-100"
          />
        ))}
      </div>

      <div className="mt-8 h-5 w-56 rounded bg-slate-200" />
      <div className="mt-3 space-y-px overflow-hidden rounded-2xl border border-slate-100">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-20 bg-slate-50"
          />
        ))}
      </div>

      <div className="mt-7 h-24 rounded-2xl bg-violet-50" />
      <div className="mt-7 h-14 rounded-2xl bg-violet-200" />
    </main>
  );
}

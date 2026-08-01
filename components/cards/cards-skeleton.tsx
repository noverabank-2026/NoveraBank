export default function CardsSkeleton() {
  return (
    <main className="min-h-screen animate-pulse bg-slate-50 pb-28">
      <section className="bg-slate-950 px-5 pb-8 pt-6">
        <div className="h-9 w-28 rounded-xl bg-white/10" />
        <div className="mt-2 h-4 w-48 rounded-lg bg-white/10" />

        <div className="mt-6 aspect-[1.586/1] rounded-[26px] bg-white/10" />

        <div className="mx-auto mt-4 h-2 w-20 rounded-full bg-white/10" />
      </section>

      <section className="-mt-3 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <div className="h-24 rounded-[26px] bg-slate-100" />
        <div className="mt-5 h-56 rounded-[28px] bg-slate-100" />
        <div className="mt-6 h-6 w-32 rounded-lg bg-slate-100" />

        <div className="mt-4 space-y-3">
          {Array.from({ length: 2 }).map(
            (_, index) => (
              <div
                key={index}
                className="h-24 rounded-2xl bg-slate-100"
              />
            ),
          )}
        </div>

        <div className="mt-6 h-44 rounded-3xl bg-slate-100" />
      </section>
    </main>
  );
}

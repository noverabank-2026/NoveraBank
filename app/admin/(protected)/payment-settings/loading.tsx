export default function PaymentSettingsLoading() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white px-4 py-5 sm:px-6">
        <div className="h-8 w-56 animate-pulse rounded-xl bg-slate-200" />
        <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded-lg bg-slate-100" />
      </div>

      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {Array.from({ length: 3 }).map(
          (_, index) => (
            <section
              key={index}
              className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="h-6 w-48 animate-pulse rounded-lg bg-slate-200" />
              <div className="mt-3 h-4 w-full max-w-md animate-pulse rounded-lg bg-slate-100" />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {Array.from({ length: 6 }).map(
                  (_, fieldIndex) => (
                    <div
                      key={fieldIndex}
                      className="h-12 animate-pulse rounded-2xl bg-slate-100"
                    />
                  ),
                )}
              </div>

              <div className="mt-5 h-28 animate-pulse rounded-2xl bg-slate-100" />
            </section>
          ),
        )}
      </main>
    </div>
  );
}

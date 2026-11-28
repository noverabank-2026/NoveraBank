type SpendingCategory = {
  name: string;
  amount: string;
  colorClassName: string;
};

const spendingCategories: SpendingCategory[] = [
  {
    name: "Shopping",
    amount: "€1,200.50",
    colorClassName: "bg-blue-500",
  },
  {
    name: "Transport",
    amount: "€450.20",
    colorClassName: "bg-emerald-500",
  },
  {
    name: "Entertainment",
    amount: "€320.40",
    colorClassName: "bg-violet-600",
  },
  {
    name: "Others",
    amount: "€879.50",
    colorClassName: "bg-slate-300",
  },
];

function SpendingDonutChart() {
  return (
    <div
      aria-label="Monthly spending distribution"
      className="relative flex size-[132px] shrink-0 items-center justify-center"
      role="img"
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(#3b82f6 0deg 151.6deg, #10b981 151.6deg 208.5deg, #7c3aed 208.5deg 249deg, #cbd5e1 249deg 360deg)",
        }}
      />

      <div className="relative size-[72px] rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(226,232,240,0.7)]" />
    </div>
  );
}

export function SpendingOverview() {
  return (
    <section
      aria-labelledby="spending-overview-title"
      className="w-full pt-2"
    >
      <div
        className={[
          "rounded-[24px] border border-slate-200/90 bg-white",
          "px-5 py-6",
          "shadow-[0_10px_35px_rgba(15,23,42,0.06)]",
        ].join(" ")}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_132px] items-center gap-4">
          <div className="min-w-0">
            <h2
              id="spending-overview-title"
              className="text-[22px] font-bold tracking-[-0.025em] text-slate-950"
            >
              Spending Overview
            </h2>

            <p className="mt-2 text-sm font-medium text-slate-500">
              This Month
            </p>

            <p className="mt-4 text-[32px] font-bold leading-none tracking-[-0.035em] text-slate-950">
              €2,850.60
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Total Spent
            </p>
          </div>

          <SpendingDonutChart />
        </div>

        <div className="mt-7 space-y-4">
          {spendingCategories.map((category) => (
            <div
              key={category.name}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className={[
                    "size-2.5 shrink-0 rounded-full",
                    category.colorClassName,
                  ].join(" ")}
                />

                <span className="truncate text-[14px] font-medium text-slate-600">
                  {category.name}
                </span>
              </div>

              <span className="shrink-0 text-[14px] font-semibold text-slate-950">
                {category.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
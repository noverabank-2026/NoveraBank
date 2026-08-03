"use client";

export type LoanApplicationStep =
  | 1
  | 2
  | 3
  | 4;

type ApplicationProgressProps = {
  currentStep: LoanApplicationStep;
};

const STEPS = [
  {
    step: 1 as const,
    label: "Loan Type",
  },
  {
    step: 2 as const,
    label: "Details",
  },
  {
    step: 3 as const,
    label: "Review",
  },
  {
    step: 4 as const,
    label: "Submit",
  },
];

export default function ApplicationProgress({
  currentStep,
}: ApplicationProgressProps) {
  return (
    <section
      aria-label={`Loan application step ${currentStep} of 4`}
      className="px-4 py-4"
    >
      <div className="mx-auto w-full max-w-md">
        <div className="flex items-start">
          {STEPS.map((item, index) => {
            const completed =
              item.step < currentStep;
            const active =
              item.step === currentStep;

            return (
              <div
                key={item.step}
                className="flex min-w-0 flex-1 items-start"
              >
                <div className="flex min-w-0 flex-col items-center">
                  <span
                    className={[
                      "inline-flex size-9 items-center justify-center rounded-full border text-xs font-black transition",
                      completed || active
                        ? "border-violet-600 bg-violet-600 text-white"
                        : "border-slate-200 bg-white text-slate-400",
                    ].join(" ")}
                    aria-current={
                      active ? "step" : undefined
                    }
                  >
                    {item.step}
                  </span>

                  <span
                    className={[
                      "mt-2 text-center text-[10px] font-bold leading-4",
                      active
                        ? "text-violet-700"
                        : completed
                          ? "text-slate-700"
                          : "text-slate-400",
                    ].join(" ")}
                  >
                    {item.label}
                  </span>
                </div>

                {index < STEPS.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className={[
                      "mt-4 h-0.5 flex-1",
                      item.step < currentStep
                        ? "bg-violet-600"
                        : "bg-slate-200",
                    ].join(" ")}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

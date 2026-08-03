import WithdrawMethodCard from "@/components/withdraw/withdraw-method-card";
import type { WithdrawalMethodView } from "@/types/withdrawal-method";

type WithdrawMethodListProps = {
  methods: WithdrawalMethodView[];
  selectedMethodId: string | null;
  onSelect: (methodId: string) => void;
  loading?: boolean;
  error?: string | null;
  disabled?: boolean;
  onRetry?: () => void;
};

function WithdrawMethodSkeleton() {
  return (
    <div className="flex items-center gap-4 px-4 py-4">
      <div className="size-12 shrink-0 animate-pulse rounded-2xl bg-slate-200" />

      <div className="min-w-0 flex-1">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="mt-2 h-3 w-48 max-w-full animate-pulse rounded bg-slate-100" />
      </div>

      <div className="h-4 w-12 animate-pulse rounded bg-slate-100" />
    </div>
  );
}

export default function WithdrawMethodList({
  methods,
  selectedMethodId,
  onSelect,
  loading = false,
  error = null,
  disabled = false,
  onRetry,
}: WithdrawMethodListProps) {
  return (
    <section aria-labelledby="withdraw-methods-title">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="withdraw-methods-title"
          className="text-base font-bold text-slate-950"
        >
          Choose Withdrawal Method
        </h2>

        {!loading && methods.length > 0 ? (
          <span className="text-xs font-medium text-slate-400">
            {methods.length} available
          </span>
        ) : null}
      </div>

      <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 4 }).map((_, index) => (
              <WithdrawMethodSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="p-5">
            <p
              role="alert"
              className="text-sm font-medium text-red-700"
            >
              {error}
            </p>

            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 min-h-11 rounded-xl bg-red-600 px-4 text-sm font-bold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
              >
                Try again
              </button>
            ) : null}
          </div>
        ) : methods.length === 0 ? (
          <div className="p-5">
            <p className="text-sm font-medium text-slate-700">
              No withdrawal method is available.
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              No active method currently matches this account,
              country and currency.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {methods.map((method) => (
              <WithdrawMethodCard
                key={method.id}
                method={method}
                selected={method.id === selectedMethodId}
                onSelect={onSelect}
                disabled={disabled}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

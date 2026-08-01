import WithdrawMethodCard from "@/components/withdraw/withdraw-method-card";
import type { WithdrawalMethodView } from "@/types/withdrawal-method";

type WithdrawMethodListProps = {
  methods: WithdrawalMethodView[];
  selectedMethodId: string | null;
  onSelect: (methodId: string) => void;
  loading?: boolean;
  error?: string | null;
};

export default function WithdrawMethodList({
  methods,
  selectedMethodId,
  onSelect,
  loading = false,
  error,
}: WithdrawMethodListProps) {
  return (
    <section>
      <h2 className="text-base font-bold text-slate-950">
        Choose Withdrawal Method
      </h2>

      <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="space-y-px">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse bg-slate-50"
              />
            ))}
          </div>
        ) : error ? (
          <p className="p-4 text-sm text-red-600">{error}</p>
        ) : methods.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">
            No withdrawal method is available.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {methods.map((method) => (
              <WithdrawMethodCard
                key={method.id}
                method={method}
                selected={method.id === selectedMethodId}
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

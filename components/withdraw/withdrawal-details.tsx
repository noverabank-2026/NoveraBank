import { Building2 } from "lucide-react";

import type { WithdrawalMethodView } from "@/types/withdrawal-method";

type WithdrawalDetailsProps = {
  method: WithdrawalMethodView;
  destinationLabel?: string;
  onEdit?: () => void;
};

export default function WithdrawalDetails({
  method,
  destinationLabel = "Destination details",
  onEdit,
}: WithdrawalDetailsProps) {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-950">
        Withdrawal Details
      </h2>

      <div className="mt-3 flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
          <Building2 className="size-6" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="font-bold text-slate-950">
            {method.name}
          </p>
          <p className="mt-1 truncate text-sm text-slate-500">
            {destinationLabel}
          </p>
        </div>

        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="min-h-11 rounded-xl px-3 text-sm font-bold text-violet-600 hover:bg-violet-50"
          >
            Edit
          </button>
        ) : null}
      </div>
    </section>
  );
}

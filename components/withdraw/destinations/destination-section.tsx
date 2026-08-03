import type { WithdrawalMethodType } from "@prisma/client";

import DestinationError from "@/components/withdraw/destinations/destination-error";
import DestinationLoading from "@/components/withdraw/destinations/destination-loading";
import DestinationSelector from "@/components/withdraw/destinations/destination-selector";
import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type DestinationSectionProps = {
  methodType: WithdrawalMethodType | null;
  destinations: WithdrawalDestinationView[];
  selectedDestinationId: string | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onSelect: (destinationId: string) => void;
  onAdd: () => void;
  onEdit?: (destination: WithdrawalDestinationView) => void;
  onSetDefault?: (
    destination: WithdrawalDestinationView,
  ) => void;
  onDeactivate?: (
    destination: WithdrawalDestinationView,
  ) => void;
  onDelete?: (
    destination: WithdrawalDestinationView,
  ) => void;
};

export default function DestinationSection({
  methodType,
  destinations,
  selectedDestinationId,
  loading = false,
  error = null,
  onRetry,
  onSelect,
  onAdd,
  onEdit,
  onSetDefault,
  onDeactivate,
  onDelete,
}: DestinationSectionProps) {
  if (!methodType) {
    return null;
  }

  return (
    <section aria-labelledby="withdraw-destination-title">
      <div className="mb-3">
        <h2
          id="withdraw-destination-title"
          className="text-base font-bold text-slate-950"
        >
          Withdrawal destination
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Choose an existing destination or add a new one.
        </p>
      </div>

      {loading ? (
        <DestinationLoading />
      ) : error ? (
        <DestinationError
          message={error}
          onRetry={onRetry}
        />
      ) : (
        <DestinationSelector
          methodType={methodType}
          destinations={destinations}
          selectedDestinationId={
            selectedDestinationId
          }
          onSelect={onSelect}
          onAdd={onAdd}
          onEdit={onEdit}
          onSetDefault={onSetDefault}
          onDeactivate={onDeactivate}
          onDelete={onDelete}
        />
      )}
    </section>
  );
}

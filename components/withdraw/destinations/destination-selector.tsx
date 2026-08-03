import AddDestinationButton from "@/components/withdraw/destinations/add-destination-button";
import DestinationEmptyState from "@/components/withdraw/destinations/destination-empty-state";
import DestinationList from "@/components/withdraw/destinations/destination-list";
import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";
import type { WithdrawalMethodType } from "@prisma/client";

type DestinationSelectorProps = {
  methodType: WithdrawalMethodType;
  destinations: WithdrawalDestinationView[];
  selectedDestinationId: string | null;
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

export default function DestinationSelector({
  methodType,
  destinations,
  selectedDestinationId,
  onSelect,
  onAdd,
  onEdit,
  onSetDefault,
  onDeactivate,
  onDelete,
}: DestinationSelectorProps) {
  if (destinations.length === 0) {
    return (
      <DestinationEmptyState
        methodType={methodType}
        onAdd={onAdd}
      />
    );
  }

  return (
    <div className="space-y-4">
      <DestinationList
        destinations={destinations}
        selectedDestinationId={
          selectedDestinationId
        }
        onSelect={onSelect}
        onEdit={onEdit}
        onSetDefault={onSetDefault}
        onDeactivate={onDeactivate}
        onDelete={onDelete}
      />

      <AddDestinationButton
        label="Add another destination"
        onClick={onAdd}
      />
    </div>
  );
}

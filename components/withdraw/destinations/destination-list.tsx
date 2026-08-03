import DestinationCard from "@/components/withdraw/destinations/destination-card";
import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type DestinationListProps = {
  destinations: WithdrawalDestinationView[];
  selectedDestinationId?: string | null;
  onSelect?: (destinationId: string) => void;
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

export default function DestinationList({
  destinations,
  selectedDestinationId = null,
  onSelect,
  onEdit,
  onSetDefault,
  onDeactivate,
  onDelete,
}: DestinationListProps) {
  return (
    <div className="space-y-3">
      {destinations.map((destination) => (
        <DestinationCard
          key={destination.id}
          destination={destination}
          selected={
            destination.id ===
            selectedDestinationId
          }
          onSelect={onSelect}
          onEdit={
            onEdit
              ? () => onEdit(destination)
              : undefined
          }
          onSetDefault={
            onSetDefault
              ? () =>
                  onSetDefault(destination)
              : undefined
          }
          onDeactivate={
            onDeactivate
              ? () =>
                  onDeactivate(destination)
              : undefined
          }
          onDelete={
            onDelete
              ? () => onDelete(destination)
              : undefined
          }
        />
      ))}
    </div>
  );
}

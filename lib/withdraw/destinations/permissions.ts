import type {
  WithdrawalDestinationRecord,
} from "@/lib/withdraw/destinations/types";

export function assertDestinationOwnership(
  destination: WithdrawalDestinationRecord | null,
  userId: string,
): asserts destination is WithdrawalDestinationRecord {
  if (!destination) {
    throw new Error(
      "The withdrawal destination was not found.",
    );
  }

  if (destination.userId !== userId) {
    throw new Error(
      "You do not have permission to access this withdrawal destination.",
    );
  }

  if (destination.deletedAt) {
    throw new Error(
      "The withdrawal destination is no longer available.",
    );
  }
}

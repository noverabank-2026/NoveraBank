"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type Options = {
  destinations: WithdrawalDestinationView[];
  preferredDestinationId?: string | null;
  autoSelect?: boolean;
};

export function useSelectedWithdrawDestination({
  destinations,
  preferredDestinationId = null,
  autoSelect = true,
}: Options) {
  const [selectedDestinationId, setSelectedDestinationId] =
    useState<string | null>(
      preferredDestinationId,
    );

  useEffect(() => {
    if (
      selectedDestinationId &&
      destinations.some(
        (destination) =>
          destination.id ===
            selectedDestinationId &&
          destination.isActive,
      )
    ) {
      return;
    }

    if (!autoSelect) {
      setSelectedDestinationId(null);
      return;
    }

    setSelectedDestinationId(
      destinations.find(
        (destination) =>
          destination.isDefault &&
          destination.isActive,
      )?.id ??
        destinations.find(
          (destination) =>
            destination.isActive,
        )?.id ??
        null,
    );
  }, [
    autoSelect,
    destinations,
    selectedDestinationId,
  ]);

  const selectedDestination = useMemo(
    () =>
      destinations.find(
        (destination) =>
          destination.id ===
          selectedDestinationId,
      ) ?? null,
    [destinations, selectedDestinationId],
  );

  const selectDestination = useCallback(
    (destinationId: string): void => {
      const destination = destinations.find(
        (item) => item.id === destinationId,
      );

      if (!destination || !destination.isActive) {
        return;
      }

      setSelectedDestinationId(
        destination.id,
      );
    },
    [destinations],
  );

  return {
    selectedDestination,
    selectedDestinationId,
    selectDestination,
    clearSelection: () =>
      setSelectedDestinationId(null),
    hasSelection: Boolean(selectedDestination),
  };
}

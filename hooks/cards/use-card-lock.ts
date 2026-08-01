"use client";

import {
  useCallback,
  useState,
} from "react";

type CardLockStatus =
  | "ACTIVE"
  | "LOCKED"
  | "BLOCKED"
  | string;

type CardLockResponse = {
  success?: boolean;
  card?: {
    id: string;
    status: CardLockStatus;
  };
  message?: string;
};

type UseCardLockOptions = Readonly<{
  cardId: string;
  initialStatus: CardLockStatus;
}>;

export function useCardLock({
  cardId,
  initialStatus,
}: UseCardLockOptions) {
  const [status, setStatus] =
    useState(initialStatus);
  const [isUpdating, setIsUpdating] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const updateLockState = useCallback(
    async (
      action: "lock" | "unlock",
      reason?: string,
    ) => {
      if (!cardId || isUpdating) {
        return false;
      }

      setIsUpdating(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/banking/cards/${encodeURIComponent(
            cardId,
          )}/${action}`,
          {
            method: "POST",
            cache: "no-store",
            credentials:
              "same-origin",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              action === "lock"
                ? {
                    reason:
                      reason?.trim() ||
                      undefined,
                  }
                : {},
            ),
          },
        );

        const payload =
          (await response.json()) as CardLockResponse;

        if (
          !response.ok ||
          !payload.card
        ) {
          throw new Error(
            payload.message ||
              `The card could not be ${action}ed.`,
          );
        }

        setStatus(payload.card.status);
        return true;
      } catch (lockError) {
        setError(
          lockError instanceof Error
            ? lockError.message
            : "The card status could not be updated.",
        );

        return false;
      } finally {
        setIsUpdating(false);
      }
    },
    [
      cardId,
      isUpdating,
    ],
  );

  const lockCard = useCallback(
    (reason?: string) =>
      updateLockState("lock", reason),
    [updateLockState],
  );

  const unlockCard = useCallback(
    () => updateLockState("unlock"),
    [updateLockState],
  );

  return {
    status,
    isLocked: status === "LOCKED",
    isUpdating,
    error,
    lockCard,
    unlockCard,
    clearError: () => setError(null),
  };
}

export default useCardLock;

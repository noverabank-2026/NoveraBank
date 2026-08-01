"use client";

import {
  useCallback,
  useTransition,
} from "react";
import {
  useRouter,
} from "next/navigation";

export function useCardsNavigation() {
  const router = useRouter();
  const [
    isNavigating,
    startTransition,
  ] = useTransition();

  const navigate = useCallback(
    (href: string) => {
      startTransition(() => {
        router.push(href);
      });
    },
    [router],
  );

  return {
    isNavigating,
    goBack: () => router.back(),
    openCards: () =>
      navigate("/cards"),
    openCard: (cardId: string) =>
      navigate(
        `/cards/${encodeURIComponent(
          cardId,
        )}`,
      ),
    openCardTransactions: (
      cardId: string,
    ) =>
      navigate(
        `/cards/${encodeURIComponent(
          cardId,
        )}/transactions`,
      ),
    openOrderPhysical: () =>
      navigate(
        "/cards/order-physical",
      ),
    openOrderReview: (
      quoteToken: string,
    ) =>
      navigate(
        `/cards/order-physical/review?quote=${encodeURIComponent(
          quoteToken,
        )}`,
      ),
    openOrderSuccess: (
      orderId: string,
    ) =>
      navigate(
        `/cards/order-physical/success?order=${encodeURIComponent(
          orderId,
        )}`,
      ),
    openOrderTracking: (
      orderId: string,
    ) =>
      navigate(
        `/cards/order-physical/track?order=${encodeURIComponent(
          orderId,
        )}`,
      ),
    openAddCard: () =>
      navigate("/cards/add"),
    openCardLock: (
      cardId: string,
    ) =>
      navigate(
        `/cards/lock?card=${encodeURIComponent(
          cardId,
        )}`,
      ),
    openCardSettings: (
      cardId: string,
    ) =>
      navigate(
        `/cards/settings?card=${encodeURIComponent(
          cardId,
        )}`,
      ),
    openCardLimits: (
      cardId: string,
    ) =>
      navigate(
        `/cards/limits?card=${encodeURIComponent(
          cardId,
        )}`,
      ),
    openCardSecurity: () =>
      navigate("/security/cards"),
  };
}

export default useCardsNavigation;

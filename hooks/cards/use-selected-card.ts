"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

export type SelectableCard = {
  id: string;
};

type UseSelectedCardOptions<
  TCard extends SelectableCard,
> = Readonly<{
  cards: TCard[];
  initialCardId?: string;
}>;

export function useSelectedCard<
  TCard extends SelectableCard,
>({
  cards,
  initialCardId,
}: UseSelectedCardOptions<TCard>) {
  const initialId =
    cards.find(
      (card) => card.id === initialCardId,
    )?.id ??
    cards[0]?.id ??
    "";

  const [selectedCardId, setSelectedCardId] =
    useState(initialId);

  const selectedCard = useMemo(
    () =>
      cards.find(
        (card) =>
          card.id === selectedCardId,
      ) ??
      cards[0] ??
      null,
    [
      cards,
      selectedCardId,
    ],
  );

  const selectCard = useCallback(
    (cardId: string) => {
      if (
        !cards.some(
          (card) => card.id === cardId,
        )
      ) {
        return;
      }

      setSelectedCardId(cardId);
    },
    [cards],
  );

  return {
    selectedCard,
    selectedCardId:
      selectedCard?.id ?? "",
    selectCard,
  };
}

export default useSelectedCard;

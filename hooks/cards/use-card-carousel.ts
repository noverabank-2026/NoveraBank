"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type UseCardCarouselOptions = Readonly<{
  itemCount: number;
  initialIndex?: number;
  loop?: boolean;
}>;

type UseCardCarouselResult = {
  activeIndex: number;
  canGoPrevious: boolean;
  canGoNext: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  goTo: (index: number) => void;
  goPrevious: () => void;
  goNext: () => void;
  handleScroll: () => void;
};

export function useCardCarousel({
  itemCount,
  initialIndex = 0,
  loop = false,
}: UseCardCarouselOptions): UseCardCarouselResult {
  const safeInitialIndex =
    itemCount > 0
      ? Math.min(
          Math.max(initialIndex, 0),
          itemCount - 1,
        )
      : 0;

  const [activeIndex, setActiveIndex] =
    useState(safeInitialIndex);

  const containerRef =
    useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (itemCount === 0) {
      setActiveIndex(0);
      return;
    }

    setActiveIndex((currentIndex) =>
      Math.min(currentIndex, itemCount - 1),
    );
  }, [itemCount]);

  const goTo = useCallback(
    (index: number) => {
      if (itemCount === 0) {
        return;
      }

      const nextIndex = Math.min(
        Math.max(index, 0),
        itemCount - 1,
      );

      const container = containerRef.current;
      const item = container?.children.item(
        nextIndex,
      ) as HTMLElement | null;

      if (item) {
        container?.scrollTo({
          left: item.offsetLeft,
          behavior: "smooth",
        });
      }

      setActiveIndex(nextIndex);
    },
    [itemCount],
  );

  const goPrevious = useCallback(() => {
    if (itemCount === 0) {
      return;
    }

    if (activeIndex > 0) {
      goTo(activeIndex - 1);
      return;
    }

    if (loop) {
      goTo(itemCount - 1);
    }
  }, [
    activeIndex,
    goTo,
    itemCount,
    loop,
  ]);

  const goNext = useCallback(() => {
    if (itemCount === 0) {
      return;
    }

    if (activeIndex < itemCount - 1) {
      goTo(activeIndex + 1);
      return;
    }

    if (loop) {
      goTo(0);
    }
  }, [
    activeIndex,
    goTo,
    itemCount,
    loop,
  ]);

  const handleScroll = useCallback(() => {
    const container = containerRef.current;

    if (
      !container ||
      container.children.length === 0
    ) {
      return;
    }

    const containerCenter =
      container.scrollLeft +
      container.clientWidth / 2;

    let closestIndex = 0;
    let closestDistance =
      Number.POSITIVE_INFINITY;

    Array.from(container.children).forEach(
      (child, index) => {
        const element =
          child as HTMLElement;

        const elementCenter =
          element.offsetLeft +
          element.offsetWidth / 2;

        const distance = Math.abs(
          containerCenter - elementCenter,
        );

        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      },
    );

    setActiveIndex(closestIndex);
  }, []);

  return useMemo(
    () => ({
      activeIndex,
      canGoPrevious:
        loop || activeIndex > 0,
      canGoNext:
        loop ||
        activeIndex < itemCount - 1,
      containerRef,
      goTo,
      goPrevious,
      goNext,
      handleScroll,
    }),
    [
      activeIndex,
      goNext,
      goPrevious,
      goTo,
      handleScroll,
      itemCount,
      loop,
    ],
  );
}

export default useCardCarousel;

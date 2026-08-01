"use client";

import CardCarouselItem, {
  type CardCarouselCard,
} from "@/components/cards/card-carousel-item";
import CardCarouselPagination from "@/components/cards/card-carousel-pagination";
import {
  useCardCarousel,
} from "@/hooks/cards/use-card-carousel";

type CardCarouselProps = Readonly<{
  cards: CardCarouselCard[];
}>;

export default function CardCarousel({
  cards,
}: CardCarouselProps) {
  const {
    activeIndex,
    containerRef,
    goTo,
    handleScroll,
  } = useCardCarousel({
    itemCount: cards.length,
  });

  if (cards.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Your cards"
      className="mt-6"
    >
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((card) => (
          <CardCarouselItem
            key={card.id}
            card={card}
          />
        ))}
      </div>

      <CardCarouselPagination
        total={cards.length}
        activeIndex={activeIndex}
        onSelect={goTo}
      />
    </section>
  );
}

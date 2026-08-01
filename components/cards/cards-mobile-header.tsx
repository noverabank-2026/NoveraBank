import CardCarousel from "@/components/cards/card-carousel";
import type {
  CardCarouselCard,
} from "@/components/cards/card-carousel-item";
import CardsPageHeading from "@/components/cards/cards-page-heading";

type CardsMobileHeaderProps = Readonly<{
  cards: CardCarouselCard[];
  unreadCount?: number;
}>;

export default function CardsMobileHeader({
  cards,
  unreadCount = 0,
}: CardsMobileHeaderProps) {
  return (
    <section className="bg-[radial-gradient(circle_at_top_right,_rgba(124,58,237,0.35),_transparent_36%),linear-gradient(180deg,#020617_0%,#071228_100%)] pb-8">
      <CardsPageHeading
        unreadCount={unreadCount}
      />

      <CardCarousel
        cards={cards}
      />
    </section>
  );
}

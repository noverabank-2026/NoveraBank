import BankCard, {
  type BankCardTheme,
} from "@/components/cards/bank-card";

export type CardCarouselCard = {
  id: string;
  cardName: string;
  network: string;
  tier?: string | null;
  maskedNumber: string;
  expiry: string;
  cardholderName: string;
  theme?: BankCardTheme;
  contactlessEnabled?: boolean;
};

type CardCarouselItemProps = Readonly<{
  card: CardCarouselCard;
}>;

export default function CardCarouselItem({
  card,
}: CardCarouselItemProps) {
  return (
    <div className="w-[84vw] max-w-[360px] shrink-0 snap-center">
      <BankCard
        cardName={card.cardName}
        network={card.network}
        tier={card.tier}
        maskedNumber={card.maskedNumber}
        expiry={card.expiry}
        cardholderName={card.cardholderName}
        theme={card.theme}
        contactlessEnabled={
          card.contactlessEnabled
        }
      />
    </div>
  );
}

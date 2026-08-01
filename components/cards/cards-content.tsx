import CardOverview, {
  type CardOverviewData,
} from "@/components/cards/card-overview";
import CardQuickActions from "@/components/cards/card-quick-actions";
import CardsEmptyState from "@/components/cards/cards-empty-state";
import CardsMobileHeader from "@/components/cards/cards-mobile-header";
import CardsSecurityBanner from "@/components/cards/cards-security-banner";
import type {
  CardCarouselCard,
} from "@/components/cards/card-carousel-item";
import type {
  CardTransactionListItem,
} from "@/components/cards/card-transaction-item";
import MyCardsSection from "@/components/cards/my-cards-section";
import type {
  MyCardListItemData,
} from "@/components/cards/my-card-list-item";
import PhysicalCardBanner from "@/components/cards/physical-card-banner";
import RecentCardTransactions from "@/components/cards/recent-card-transactions";

export type CardsContentData = {
  cards: CardCarouselCard[];
  cardList: MyCardListItemData[];
  overview: CardOverviewData;
  transactions: CardTransactionListItem[];
  unreadNotifications: number;
};

type CardsContentProps = Readonly<{
  data: CardsContentData;
}>;

export default function CardsContent({
  data,
}: CardsContentProps) {
  const selectedCardId =
    data.cards[0]?.id ?? null;

  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <CardsMobileHeader
        cards={data.cards}
        unreadCount={
          data.unreadNotifications
        }
      />

      <div className="-mt-4 rounded-t-[30px] bg-white pb-10 pt-4">
        <CardQuickActions
          selectedCardId={selectedCardId}
        />

        <div className="space-y-7 px-5 pt-6">
          <PhysicalCardBanner />

          {data.cardList.length === 0 ? (
            <CardsEmptyState />
          ) : (
            <MyCardsSection
              cards={data.cardList}
            />
          )}

          <CardOverview
            overview={data.overview}
          />

          <RecentCardTransactions
            transactions={
              data.transactions
            }
          />

          <CardsSecurityBanner />
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";

import MyCardListItem, {
  type MyCardListItemData,
} from "@/components/cards/my-card-list-item";

type MyCardsSectionProps = Readonly<{
  cards: MyCardListItemData[];
}>;

export default function MyCardsSection({
  cards,
}: MyCardsSectionProps) {
  if (cards.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-950">
          My Cards
        </h2>

        <Link
          href="/cards/add"
          className="text-sm font-bold text-violet-600"
        >
          Add New Card
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {cards.map((card) => (
          <MyCardListItem
            key={card.id}
            card={card}
          />
        ))}
      </div>
    </section>
  );
}

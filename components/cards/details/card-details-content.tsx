"use client";

import {
  useState,
} from "react";

import CardDangerZone from "@/components/cards/details/card-danger-zone";
import CardDetailsActions from "@/components/cards/details/card-details-actions";
import CardDetailsBalance from "@/components/cards/details/card-details-balance";
import CardDetailsHeader from "@/components/cards/details/card-details-header";
import CardInformation from "@/components/cards/details/card-information";
import CardLinkedAccount from "@/components/cards/details/card-linked-account";
import CardSensitiveDetails from "@/components/cards/details/card-sensitive-details";
import CardSpendingSummary from "@/components/cards/details/card-spending-summary";
import CardTransactionList, {
  type CardDetailsTransaction,
} from "@/components/cards/details/card-transaction-list";

export type CardDetailsContentData = {
  id: string;
  cardName: string;
  cardType: string;
  network: string;
  status: string;
  locked: boolean;
  maskedNumber: string;
  fullNumber?: string | null;
  expiry: string;
  cvv?: string | null;
  cardholderName: string;
  formattedBalance: string;
  formattedAvailableBalance?: string;

  linkedAccount: {
    id: string;
    displayName: string;
    iban: string | null;
    currency: string;
    formattedAvailableBalance: string;
  };

  spending: {
    formattedSpentThisMonth: string;
    formattedMonthlyLimit: string;
    formattedAvailableLimit: string;
  };

  transactions: CardDetailsTransaction[];
};

type CardDetailsContentProps = Readonly<{
  data: CardDetailsContentData;
  onReplaceCard?: () => void;
  onCancelCard?: () => void;
}>;

export default function CardDetailsContent({
  data,
  onReplaceCard,
  onCancelCard,
}: CardDetailsContentProps) {
  const [
    balanceHidden,
    setBalanceHidden,
  ] = useState(false);

  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-[radial-gradient(circle_at_top_right,_rgba(124,58,237,0.35),_transparent_36%),linear-gradient(180deg,#020617_0%,#071228_100%)] pb-8">
        <CardDetailsHeader
          title={data.cardName}
          subtitle="Manage your card securely"
        />

        <div className="mt-6 px-5">
          <CardDetailsBalance
            formattedBalance={
              data.formattedBalance
            }
            formattedAvailable={
              data.formattedAvailableBalance
            }
            hidden={balanceHidden}
            onToggleVisibility={() => {
              setBalanceHidden(
                (current) =>
                  !current,
              );
            }}
          />
        </div>
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <div className="mx-auto max-w-2xl space-y-5">
          <CardDetailsActions
            cardId={data.id}
            locked={data.locked}
          />

          <CardSensitiveDetails
            cardId={data.id}
            maskedNumber={
              data.maskedNumber
            }
            fullNumber={
              data.fullNumber ??
              null
            }
            expiry={data.expiry}
            cvv={
              data.cvv ??
              null
            }
            status={data.status}
          />

          <CardInformation
            cardType={data.cardType}
            network={data.network}
            status={data.status}
            expiry={data.expiry}
            cardholderName={
              data.cardholderName
            }
          />

          <CardLinkedAccount
            accountId={
              data.linkedAccount.id
            }
            accountName={
              data.linkedAccount
                .displayName
            }
            iban={
              data.linkedAccount.iban
            }
            currency={
              data.linkedAccount
                .currency
            }
            formattedAvailableBalance={
              data.linkedAccount
                .formattedAvailableBalance
            }
          />

          <CardSpendingSummary
            formattedSpentThisMonth={
              data.spending
                .formattedSpentThisMonth
            }
            formattedMonthlyLimit={
              data.spending
                .formattedMonthlyLimit
            }
            formattedAvailableLimit={
              data.spending
                .formattedAvailableLimit
            }
          />

          <CardTransactionList
            cardId={data.id}
            transactions={
              data.transactions
            }
          />

          <CardDangerZone
            onReplace={
              onReplaceCard
            }
            onCancel={
              onCancelCard
            }
          />
        </div>
      </section>
    </main>
  );
}
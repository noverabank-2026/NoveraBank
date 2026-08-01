"use client";

import { useMemo, useRef, useState } from "react";

import AmountInput from "@/components/transfers/amount-input";
import IbanRecipientInput from "@/components/transfers/iban-recipient-input";
import NoveraRecipientSearch from "@/components/transfers/novera-recipient-search";
import QuickAmounts from "@/components/transfers/quick-amounts";
import RecipientMethodTabs, {
  type RecipientMethod,
} from "@/components/transfers/recipient-method-tabs";
import ResolvedIbanRecipientCard from "@/components/transfers/resolved-iban-recipient";
import ReviewTransferButton from "@/components/transfers/review-transfer-button";
import SecurityBanner from "@/components/transfers/security-banner";
import SelectedRecipientCard from "@/components/transfers/selected-recipient-card";
import SourceAccountSelector from "@/components/transfers/source-account-selector";
import TransferDirectionIndicator from "@/components/transfers/transfer-direction-indicator";
import TransferHistoryList from "@/components/transfers/transfer-history-list";
import TransferMobileHeader from "@/components/transfers/transfer-mobile-header";
import TransferSummary from "@/components/transfers/transfer-summary";
import TransferTabs, {
  type TransferTab,
} from "@/components/transfers/transfer-tabs";
import type {
  NoveraRecipient,
  ResolvedIbanRecipient,
  TransferHistoryItemData,
  TransferQuotePreview,
  TransferSourceAccount,
} from "@/lib/transfers/types";

type TransferContentProps = Readonly<{
  accounts: TransferSourceAccount[];
  transfers: TransferHistoryItemData[];
  quickAmounts: readonly number[];
  onCreateQuote: (input: {
    sourceAccountId: string;
    recipientAccountId: string;
    amount: string;
    currency: string;
  }) => Promise<void>;
}>;

export default function TransferContent({
  accounts,
  transfers,
  quickAmounts,
  onCreateQuote,
}: TransferContentProps) {
  const [tab, setTab] = useState<TransferTab>("SEND");
  const [method, setMethod] = useState<RecipientMethod>("NOVERA_USER");
  const [sourceAccountId, setSourceAccountId] = useState(accounts[0]?.id ?? "");
  const [recipient, setRecipient] = useState<NoveraRecipient | null>(null);
  const [resolvedIban, setResolvedIban] =
    useState<ResolvedIbanRecipient | null>(null);
  const [iban, setIban] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const amountRef = useRef<HTMLDivElement | null>(null);

  const sourceAccount =
    accounts.find((account) => account.id === sourceAccountId) ?? accounts[0];

  const recipientAccountId =
    method === "NOVERA_USER"
      ? recipient?.accountId
      : resolvedIban?.accountId;

  const numericAmount = Number(amount || 0);
  const validAmount =
    numericAmount > 0 &&
    sourceAccount !== undefined &&
    numericAmount <= Number(sourceAccount.availableBalance);

  const summary = useMemo<TransferQuotePreview>(
    () => ({
      amount: numericAmount.toFixed(2),
      fee: "0",
      totalDebit: numericAmount.toFixed(2),
      currency: sourceAccount?.currency ?? "EUR",
      formattedFee: sourceAccount
        ? new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: sourceAccount.currency,
          }).format(0)
        : "€0.00",
      formattedTotalDebit: sourceAccount
        ? new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: sourceAccount.currency,
          }).format(numericAmount)
        : "€0.00",
      transferTypeLabel: "Instant Transfer",
      processingTimeLabel: "Instant",
    }),
    [numericAmount, sourceAccount],
  );

  const submit = async () => {
    if (!sourceAccount || !recipientAccountId || !validAmount || loading) {
      return;
    }

    setLoading(true);

    try {
      await onCreateQuote({
        sourceAccountId: sourceAccount.id,
        recipientAccountId,
        amount,
        currency: sourceAccount.currency,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 pb-28">
      <div className="bg-[radial-gradient(circle_at_bottom_right,_rgba(124,44,255,0.38),_transparent_30%),linear-gradient(180deg,#020617_0%,#071228_100%)] pb-8">
        <TransferMobileHeader />
        <TransferTabs value={tab} onChange={setTab} />

        {tab === "SEND" ? (
          <>
            <SourceAccountSelector
              accounts={accounts}
              selectedAccountId={sourceAccountId}
              onChange={setSourceAccountId}
            />
            <TransferDirectionIndicator />
          </>
        ) : null}
      </div>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        {tab === "HISTORY" ? (
          <TransferHistoryList transfers={transfers} />
        ) : (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-950">To</h2>

              <div className="mt-4 rounded-3xl border border-slate-200 p-3">
                <RecipientMethodTabs
                  value={method}
                  onChange={(nextMethod) => {
                    setMethod(nextMethod);
                    setRecipient(null);
                    setResolvedIban(null);
                  }}
                />

                <div className="mt-4">
                  {method === "NOVERA_USER" ? (
                    recipient ? (
                      <SelectedRecipientCard
                        recipient={recipient}
                        onClear={() => setRecipient(null)}
                      />
                    ) : (
                      <NoveraRecipientSearch onSelect={setRecipient} />
                    )
                  ) : (
                    <div className="space-y-3">
                      <IbanRecipientInput
                        value={iban}
                        onChange={setIban}
                        onResolved={setResolvedIban}
                      />
                      {resolvedIban ? (
                        <ResolvedIbanRecipientCard recipient={resolvedIban} />
                      ) : null}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div ref={amountRef}>
              <AmountInput
                value={amount}
                currency={sourceAccount?.currency ?? "EUR"}
                onChange={setAmount}
                amountInWords={null}
                error={
                  sourceAccount && numericAmount > Number(sourceAccount.availableBalance)
                    ? "The amount exceeds your available balance."
                    : null
                }
              />
            </div>

            <QuickAmounts
              values={quickAmounts}
              selectedAmount={amount}
              currency={sourceAccount?.currency ?? "EUR"}
              onSelect={setAmount}
              onOther={() =>
                amountRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                })
              }
            />

            <TransferSummary summary={summary} />
            <SecurityBanner />

            <ReviewTransferButton
              disabled={!sourceAccount || !recipientAccountId || !validAmount}
              loading={loading}
              onClick={submit}
            />
          </div>
        )}
      </section>
    </main>
  );
}

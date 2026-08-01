import { Clock3, Coins, WalletCards, Zap } from "lucide-react";

import TransferSummaryItem from "@/components/transfers/transfer-summary-item";
import type { TransferQuotePreview } from "@/lib/transfers/types";

type TransferSummaryProps = Readonly<{
  summary: TransferQuotePreview;
}>;

export default function TransferSummary({
  summary,
}: TransferSummaryProps) {
  return (
    <section className="grid grid-cols-2 divide-x divide-y divide-violet-100 overflow-hidden rounded-3xl border border-violet-100 bg-violet-50/60">
      <TransferSummaryItem
        icon={Zap}
        label="Transfer Type"
        value={summary.transferTypeLabel}
      />
      <TransferSummaryItem
        icon={Coins}
        label="Transfer Fee"
        value={summary.formattedFee}
        badge={summary.fee === "0" ? "FREE" : undefined}
      />
      <TransferSummaryItem
        icon={Clock3}
        label="Processing Time"
        value={summary.processingTimeLabel}
      />
      <TransferSummaryItem
        icon={WalletCards}
        label="You Will Spend"
        value={summary.formattedTotalDebit}
      />
    </section>
  );
}

import CopyField from "@/components/add-money/instructions/copy-field";
import CryptoAmountSummary from "@/components/add-money/instructions/crypto-amount-summary";
import QrCodeCard from "@/components/add-money/instructions/qr-code-card";
import type {
  CryptoDepositInstructions,
} from "@/types/deposit-instructions";

type CryptoInstructionsCardProps = Readonly<{
  amountEur: number;
  instructions: CryptoDepositInstructions;
  qrCodeDataUrl?: string | null;
}>;

export default function CryptoInstructionsCard({
  amountEur,
  instructions,
  qrCodeDataUrl = null,
}: CryptoInstructionsCardProps) {
  return (
    <div className="space-y-5">
      <CryptoAmountSummary
        amountEur={amountEur}
        amountUsdt={instructions.amountUsdt}
        exchangeRate={instructions.exchangeRate}
      />

      <section className="rounded-[24px] border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-black text-slate-950">
            Payment Details
          </h2>

          <p className="mt-1 text-sm text-slate-500 leading-6">
            Send the exact USDT amount shown above using the
            <span className="font-bold text-emerald-700">
              {" "}TRC20{" "}
            </span>
            network only.
          </p>
        </div>

        <div className="space-y-4 p-5">
          <CopyField
            label="Network"
            value={instructions.network}
          />

          <CopyField
            label="Wallet Address"
            value={instructions.walletAddress}
            monospace
          />
        </div>
      </section>

      <QrCodeCard
        qrCodeDataUrl={qrCodeDataUrl}
        walletAddress={instructions.walletAddress}
      />
    </div>
  );
}
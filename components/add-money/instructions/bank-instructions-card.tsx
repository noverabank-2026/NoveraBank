import {
  Landmark,
} from "lucide-react";

import CopyField from "@/components/add-money/instructions/copy-field";
import type {
  BankDepositInstructions,
} from "@/types/deposit-instructions";

type BankInstructionsCardProps = Readonly<{
  amountEur: number;
  instructions: BankDepositInstructions;
}>;

function formatEuro(
  amount: number,
): string {
  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(amount);
}

export default function BankInstructionsCard({
  amountEur,
  instructions,
}: BankInstructionsCardProps) {
  return (
    <div className="space-y-5">
      {/* Amount */}
      <section className="overflow-hidden rounded-[24px] border border-blue-200 bg-blue-50">
        <div className="border-b border-blue-200 bg-white/70 px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
              <Landmark
                className="size-5 text-blue-700"
                aria-hidden="true"
              />
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-700">
                Amount to Transfer
              </p>

              <p className="mt-1 text-sm leading-6 text-blue-900">
                Please transfer the exact amount shown below using the
                official bank details provided by Novera Bank.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5">
          <p className="text-4xl font-black tracking-tight text-blue-950">
            {formatEuro(amountEur)}
          </p>
        </div>
      </section>

      {/* Bank Details */}
      <section className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-black text-slate-950">
            Bank Transfer Details
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Copy the bank information below exactly as displayed before
            making your transfer.
          </p>
        </div>

        <div className="space-y-1 p-5">
          <CopyField
            label="Bank Name"
            value={instructions.bankName}
          />

          <CopyField
            label="Account Holder"
            value={instructions.accountHolderName}
          />

          <CopyField
            label="IBAN"
            value={instructions.iban}
            monospace
          />

          <CopyField
            label="BIC / SWIFT"
            value={instructions.bic}
            monospace
          />
        </div>
      </section>
    </div>
  );
}
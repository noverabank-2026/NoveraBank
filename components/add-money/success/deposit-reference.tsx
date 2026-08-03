import CopyField from "@/components/add-money/instructions/copy-field";

type DepositReferenceProps = {
  reference: string;
};

export default function DepositReference({
  reference,
}: DepositReferenceProps) {
  return (
    <div className="rounded-2xl bg-slate-50 px-4">
      <CopyField
        label="Deposit Reference"
        value={reference}
        monospace
      />
    </div>
  );
}

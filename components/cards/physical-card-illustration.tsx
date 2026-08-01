import BankCard from "@/components/cards/bank-card";

export default function PhysicalCardIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[220px]">
      <div className="absolute inset-4 rounded-full bg-violet-200/60 blur-2xl" />

      <div className="relative rotate-6">
        <BankCard
          cardName="Novera Physical Card"
          network="VISA"
          tier="Debit"
          maskedNumber="•••• •••• •••• 5678"
          expiry="06/28"
          cardholderName="NOVERA CLIENT"
          theme="black"
        />
      </div>
    </div>
  );
}

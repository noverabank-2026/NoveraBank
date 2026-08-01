import { Info } from "lucide-react";

type ImportantInformationProps = {
  minimum?: string;
  maximum?: string;
  dailyLimit?: string;
  currency?: string;
};

export default function ImportantInformation({
  minimum = "10.00",
  maximum = "10,000.00",
  dailyLimit = "5,000.00",
  currency = "EUR",
}: ImportantInformationProps) {
  const symbol = currency === "EUR" ? "€" : `${currency} `;

  const items = [
    `Minimum withdrawal: ${symbol}${minimum}`,
    `Maximum withdrawal: ${symbol}${maximum}`,
    `Daily limit: ${symbol}${dailyLimit}`,
    "Withdrawals are processed on business days only",
    "All withdrawals are secure and encrypted",
  ];

  return (
    <section>
      <h2 className="text-lg font-bold text-slate-950">
        Important Information
      </h2>

      <ul className="mt-4 space-y-3 text-sm text-slate-600">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <Info className="mt-0.5 size-4 shrink-0 text-slate-500" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

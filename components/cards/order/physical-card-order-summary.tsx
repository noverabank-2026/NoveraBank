import {
  CreditCard,
  MapPin,
  PackageCheck,
  Truck,
} from "lucide-react";

type PhysicalCardOrderSummaryProps = Readonly<{
  cardName: string;
  accountName: string;
  cardholderName: string;
  deliveryAddress: string;
  shippingMethod: string;
  estimatedDelivery: string;
  formattedCardFee: string;
  formattedShippingFee: string;
  formattedTaxAmount: string;
  formattedTotalAmount: string;
}>;

function SummaryRow({
  label,
  value,
  strong = false,
}: Readonly<{
  label: string;
  value: string;
  strong?: boolean;
}>) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-slate-500">
        {label}
      </dt>

      <dd
        className={[
          "max-w-[58%] text-right text-sm",
          strong
            ? "font-bold text-slate-950"
            : "font-semibold text-slate-700",
        ].join(" ")}
      >
        {value}
      </dd>
    </div>
  );
}

export default function PhysicalCardOrderSummary({
  cardName,
  accountName,
  cardholderName,
  deliveryAddress,
  shippingMethod,
  estimatedDelivery,
  formattedCardFee,
  formattedShippingFee,
  formattedTaxAmount,
  formattedTotalAmount,
}: PhysicalCardOrderSummaryProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-slate-950">
        Order summary
      </h2>

      <div className="mt-5 grid gap-3">
        <div className="flex gap-3 rounded-2xl bg-slate-50 p-4">
          <CreditCard
            className="mt-0.5 size-5 shrink-0 text-violet-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold text-slate-950">
              {cardName}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {cardholderName} · {accountName}
            </p>
          </div>
        </div>

        <div className="flex gap-3 rounded-2xl bg-slate-50 p-4">
          <MapPin
            className="mt-0.5 size-5 shrink-0 text-violet-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold text-slate-950">
              Delivery address
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {deliveryAddress}
            </p>
          </div>
        </div>

        <div className="flex gap-3 rounded-2xl bg-slate-50 p-4">
          <Truck
            className="mt-0.5 size-5 shrink-0 text-violet-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold text-slate-950">
              {shippingMethod}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {estimatedDelivery}
            </p>
          </div>
        </div>
      </div>

      <dl className="mt-5 border-t border-slate-100 pt-3">
        <SummaryRow
          label="Card fee"
          value={formattedCardFee}
        />
        <SummaryRow
          label="Shipping fee"
          value={formattedShippingFee}
        />
        <SummaryRow
          label="Tax"
          value={formattedTaxAmount}
        />

        <div className="mt-2 border-t border-slate-100 pt-2">
          <SummaryRow
            label="Total"
            value={formattedTotalAmount}
            strong
          />
        </div>
      </dl>

      <div className="mt-5 flex gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-800">
        <PackageCheck
          className="mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />

        <p className="text-xs leading-5">
          Your order will only be submitted after final confirmation.
        </p>
      </div>
    </section>
  );
}

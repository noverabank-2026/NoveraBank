"use client";

import ShippingMethodItem, {
  type ShippingMethodOption,
} from "@/components/cards/order/shipping-method-item";

type ShippingMethodSelectorProps = Readonly<{
  methods: ShippingMethodOption[];
  selectedMethodId: string;
  disabled?: boolean;
  onSelect: (methodId: string) => void;
}>;

export default function ShippingMethodSelector({
  methods,
  selectedMethodId,
  disabled = false,
  onSelect,
}: ShippingMethodSelectorProps) {
  return (
    <section
      aria-labelledby="shipping-method-title"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2
          id="shipping-method-title"
          className="text-lg font-bold text-slate-950"
        >
          Shipping method
        </h2>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          Choose how quickly you want your card delivered.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {methods.map((method) => (
          <ShippingMethodItem
            key={method.id}
            method={method}
            selected={
              method.id === selectedMethodId
            }
            disabled={disabled}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}

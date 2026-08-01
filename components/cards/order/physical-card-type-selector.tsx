"use client";

import PhysicalCardProductCard, {
  type PhysicalCardProduct,
} from "@/components/cards/order/physical-card-product-card";

type PhysicalCardTypeSelectorProps = Readonly<{
  products: PhysicalCardProduct[];
  selectedProductId: string;
  disabled?: boolean;
  onSelect: (productId: string) => void;
}>;

export default function PhysicalCardTypeSelector({
  products,
  selectedProductId,
  disabled = false,
  onSelect,
}: PhysicalCardTypeSelectorProps) {
  return (
    <section
      aria-labelledby="physical-card-type-title"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2
          id="physical-card-type-title"
          className="text-lg font-bold text-slate-950"
        >
          Choose your card
        </h2>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          Select the physical card product that best matches your needs.
        </p>
      </div>

      <div className="mt-5 space-y-4">
        {products.map((product) => (
          <PhysicalCardProductCard
            key={product.id}
            product={product}
            selected={product.id === selectedProductId}
            disabled={disabled}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}

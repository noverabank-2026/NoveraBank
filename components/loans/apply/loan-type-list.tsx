"use client";

import LoanTypeCard from "@/components/loans/apply/loan-type-card";
import type {
  LoanProductDefinition,
} from "@/types/loan-product";

type LoanTypeListProps = {
  products: LoanProductDefinition[];
  selectedProductCode?: string | null;
  onSelect: (
    product: LoanProductDefinition,
  ) => void;
};

export default function LoanTypeList({
  products,
  selectedProductCode = null,
  onSelect,
}: LoanTypeListProps) {
  if (products.length === 0) {
    return (
      <section className="rounded-[24px] border border-dashed border-slate-300 bg-white p-6 text-center">
        <h2 className="text-base font-black text-slate-950">
          No loan products available
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Loan products could not be displayed at this time.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="loan-type-list-title">
      <div className="mb-4">
        <h2
          id="loan-type-list-title"
          className="text-lg font-black text-slate-950"
        >
          Choose a Loan Type
        </h2>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          Select the product that best matches your needs.
        </p>
      </div>

      <div className="space-y-3">
        {products.map((product) => (
          <LoanTypeCard
            key={product.code}
            product={product}
            selected={
              selectedProductCode ===
              product.code
            }
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}

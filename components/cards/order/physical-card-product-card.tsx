"use client";

import {
  Check,
  CreditCard,
  Sparkles,
} from "lucide-react";

export type PhysicalCardProduct = {
  id: string;
  name: string;
  description: string;
  fee: string;
  formattedFee: string;
  network: "VISA" | "MASTERCARD";
  tier: string;
  features: string[];
  available: boolean;
};

type PhysicalCardProductCardProps = Readonly<{
  product: PhysicalCardProduct;
  selected: boolean;
  disabled?: boolean;
  onSelect: (productId: string) => void;
}>;

export default function PhysicalCardProductCard({
  product,
  selected,
  disabled = false,
  onSelect,
}: PhysicalCardProductCardProps) {
  return (
    <button
      type="button"
      disabled={disabled || !product.available}
      onClick={() => onSelect(product.id)}
      aria-pressed={selected}
      className={[
        "w-full rounded-3xl border p-5 text-left transition",
        selected
          ? "border-violet-500 bg-violet-50 shadow-sm ring-4 ring-violet-100"
          : "border-slate-200 bg-white hover:border-violet-200",
        disabled || !product.available
          ? "cursor-not-allowed opacity-60"
          : "",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <span
            className={[
              "flex size-12 shrink-0 items-center justify-center rounded-2xl",
              selected
                ? "bg-violet-600 text-white"
                : "bg-slate-100 text-slate-600",
            ].join(" ")}
          >
            <CreditCard
              className="size-6"
              aria-hidden="true"
            />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-950">
                {product.name}
              </h3>

              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                {product.tier}
              </span>
            </div>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              {product.description}
            </p>
          </div>
        </div>

        <span
          className={[
            "flex size-7 shrink-0 items-center justify-center rounded-full border",
            selected
              ? "border-violet-600 bg-violet-600 text-white"
              : "border-slate-300 bg-white text-transparent",
          ].join(" ")}
        >
          <Check
            className="size-4"
            aria-hidden="true"
          />
        </span>
      </div>

      <div className="mt-5 grid gap-2">
        {product.features.slice(0, 3).map((feature) => (
          <div
            key={feature}
            className="flex items-center gap-2 text-sm text-slate-600"
          >
            <Sparkles
              className="size-4 text-violet-500"
              aria-hidden="true"
            />
            {feature}
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-semibold text-slate-500">
          {product.network}
        </span>

        <span className="text-sm font-bold text-slate-950">
          {product.formattedFee}
        </span>
      </div>
    </button>
  );
}

"use client";

import {
  Check,
  Clock3,
  Truck,
} from "lucide-react";

export type ShippingMethodOption = {
  id: string;
  name: string;
  description: string;
  formattedFee: string;
  estimatedDelivery: string;
  available: boolean;
};

type ShippingMethodItemProps = Readonly<{
  method: ShippingMethodOption;
  selected: boolean;
  disabled?: boolean;
  onSelect: (methodId: string) => void;
}>;

export default function ShippingMethodItem({
  method,
  selected,
  disabled = false,
  onSelect,
}: ShippingMethodItemProps) {
  return (
    <button
      type="button"
      disabled={disabled || !method.available}
      onClick={() => onSelect(method.id)}
      aria-pressed={selected}
      className={[
        "flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition",
        selected
          ? "border-violet-500 bg-violet-50 ring-4 ring-violet-100"
          : "border-slate-200 bg-white hover:border-violet-200",
        disabled || !method.available
          ? "cursor-not-allowed opacity-60"
          : "",
      ].join(" ")}
    >
      <span
        className={[
          "flex size-11 shrink-0 items-center justify-center rounded-2xl",
          selected
            ? "bg-violet-600 text-white"
            : "bg-slate-100 text-slate-600",
        ].join(" ")}
      >
        <Truck
          className="size-5"
          aria-hidden="true"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-slate-950">
            {method.name}
          </span>

          <span className="text-sm font-bold text-slate-950">
            {method.formattedFee}
          </span>
        </span>

        <span className="mt-1 block text-xs leading-5 text-slate-500">
          {method.description}
        </span>

        <span className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-violet-600">
          <Clock3
            className="size-3.5"
            aria-hidden="true"
          />
          {method.estimatedDelivery}
        </span>
      </span>

      <span
        className={[
          "mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border",
          selected
            ? "border-violet-600 bg-violet-600 text-white"
            : "border-slate-300 text-transparent",
        ].join(" ")}
      >
        <Check
          className="size-3.5"
          aria-hidden="true"
        />
      </span>
    </button>
  );
}

"use client";

import {
  BriefcaseBusiness,
  Car,
  ChevronRight,
  Home,
  UserRound,
} from "lucide-react";

import type {
  LoanProductDefinition,
} from "@/types/loan-product";

type LoanTypeCardProps = {
  product: LoanProductDefinition;
  selected: boolean;
  onSelect: (
    product: LoanProductDefinition,
  ) => void;
};

function getProductIcon(
  icon: LoanProductDefinition["icon"],
) {
  switch (icon) {
    case "HOME":
      return Home;
    case "CAR":
      return Car;
    case "BRIEFCASE":
      return BriefcaseBusiness;
    case "USER":
    default:
      return UserRound;
  }
}

function getAccentClasses(
  accent: LoanProductDefinition["accent"],
): string {
  switch (accent) {
    case "BLUE":
      return "from-blue-500 to-indigo-700";
    case "GREEN":
      return "from-emerald-500 to-teal-700";
    case "VIOLET":
      return "from-fuchsia-500 to-violet-700";
    case "PURPLE":
    default:
      return "from-violet-500 to-purple-700";
  }
}

function formatMoney(
  amount: number,
): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function LoanTypeCard({
  product,
  selected,
  onSelect,
}: LoanTypeCardProps) {
  const Icon = getProductIcon(
    product.icon,
  );

  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      aria-pressed={selected}
      className={[
        "flex min-h-28 w-full items-center gap-4 rounded-[24px] border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2",
        selected
          ? "border-violet-600 ring-2 ring-violet-100"
          : "border-slate-200",
      ].join(" ")}
    >
      <span
        className={[
          "inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-sm",
          getAccentClasses(
            product.accent,
          ),
        ].join(" ")}
      >
        <Icon
          className="size-7"
          aria-hidden="true"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-base font-black text-slate-950">
          {product.name}
        </span>

        <span className="mt-1 block text-xs leading-5 text-slate-500">
          {product.shortDescription}
        </span>

        <span className="mt-2 block text-xs font-bold text-violet-700">
          Up to{" "}
          {formatMoney(
            product.maximumAmount,
          )}
        </span>
      </span>

      <ChevronRight
        className={[
          "size-5 shrink-0 transition",
          selected
            ? "text-violet-700"
            : "text-slate-300",
        ].join(" ")}
        aria-hidden="true"
      />
    </button>
  );
}

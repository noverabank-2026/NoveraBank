import Link from "next/link";
import {
  ArrowRightLeft,
  BanknoteArrowDown,
  ChartNoAxesCombined,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

type FeatureItem = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  iconContainerClassName: string;
  iconClassName: string;
};

const features: FeatureItem[] = [
  {
    title: "Add Money",
    description: "Top up your account instantly",
    href: "/add-money",
    icon: WalletCards,
    iconContainerClassName: "bg-violet-50",
    iconClassName: "text-violet-600",
  },
  {
    title: "Send & Receive",
    description: "Transfer money globally",
    href: "/transfers",
    icon: ArrowRightLeft,
    iconContainerClassName: "bg-blue-50",
    iconClassName: "text-blue-600",
  },
  {
    title: "Withdraw Cash",
    description: "From ATMs worldwide",
    href: "/withdraw",
    icon: BanknoteArrowDown,
    iconContainerClassName: "bg-emerald-50",
    iconClassName: "text-emerald-600",
  },
  {
    title: "Get a Loan",
    description: "Personal or business loans",
    href: "/loans",
    icon: ChartNoAxesCombined,
    iconContainerClassName: "bg-violet-50",
    iconClassName: "text-violet-600",
  },
];

function FeatureCard({
  feature,
}: {
  feature: FeatureItem;
}) {
  const Icon = feature.icon;

  return (
    <Link
      href={feature.href}
      aria-label={`${feature.title}: ${feature.description}`}
      className={[
        "group flex min-w-0 flex-col items-center",
        "rounded-2xl px-2 py-4 text-center",
        "transition duration-200",
        "hover:bg-slate-50",
        "focus-visible:outline-none",
        "focus-visible:ring-2",
        "focus-visible:ring-blue-500",
        "focus-visible:ring-offset-2",
      ].join(" ")}
    >
      <div
        className={cn(
          [
            "flex size-12 items-center justify-center",
            "rounded-[15px]",
            "transition duration-200",
            "group-hover:-translate-y-0.5",
            "group-hover:shadow-sm",
          ],
          feature.iconContainerClassName,
        )}
      >
        <Icon
          aria-hidden="true"
          className={cn(
            "size-6",
            feature.iconClassName,
          )}
          strokeWidth={2.4}
        />
      </div>

      <h2 className="mt-3 text-[13px] font-bold leading-[17px] text-slate-950 min-[390px]:text-[14px]">
        {feature.title}
      </h2>

      <p className="mt-1.5 max-w-[82px] text-[11px] leading-[16px] text-slate-500 min-[390px]:max-w-[90px] min-[390px]:text-[12px]">
        {feature.description}
      </p>
    </Link>
  );
}

export function FeatureGrid() {
  return (
    <section
      aria-labelledby="home-features-title"
      className="relative z-30 -mt-[58px] px-3"
    >
      <h2
        id="home-features-title"
        className="sr-only"
      >
        Novera Bank services
      </h2>

      <div
        className={[
          "mx-auto w-full max-w-[406px]",
          "overflow-hidden rounded-[22px]",
          "border border-slate-200/90",
          "bg-white",
          "shadow-[0_12px_40px_rgba(15,23,42,0.10)]",
        ].join(" ")}
      >
        <div className="grid grid-cols-4 divide-x divide-slate-100 px-1 py-1.5">
          {features.map((feature) => (
            <FeatureCard
              key={feature.href}
              feature={feature}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
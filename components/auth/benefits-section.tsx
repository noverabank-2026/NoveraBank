import {
  Globe2,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type AuthBenefitItem = {
  id: string;
  title: string;
  description: string;
  icon?: LucideIcon;
  customIcon?: ReactNode;
  iconClassName?: string;
  iconContainerClassName?: string;
};

export type BenefitsSectionProps = {
  items?: readonly AuthBenefitItem[];
  title?: string;
  description?: string;
  showHeading?: boolean;
  variant?: "default" | "compact" | "card";
  columns?: 1 | 2 | 3;
  className?: string;
  gridClassName?: string;
  itemClassName?: string;
};

const DEFAULT_BENEFITS: readonly AuthBenefitItem[] = [
  {
    id: "bank-security",
    title: "Bank-level Security",
    description:
      "Your personal and banking data is protected with advanced encryption.",
    icon: ShieldCheck,
    iconContainerClassName:
      "bg-violet-100 text-violet-700",
  },
  {
    id: "fast-access",
    title: "Fast & Secure Access",
    description:
      "Sign in quickly and manage your finances securely at any time.",
    icon: Zap,
    iconContainerClassName:
      "bg-emerald-100 text-emerald-700",
  },
  {
    id: "worldwide-access",
    title: "Worldwide Access",
    description:
      "Access your Novera Bank account securely wherever you are.",
    icon: Globe2,
    iconContainerClassName:
      "bg-blue-100 text-blue-700",
  },
];

function getColumnsClass(
  columns: BenefitsSectionProps["columns"],
): string {
  switch (columns) {
    case 1:
      return "grid-cols-1";

    case 2:
      return "grid-cols-2";

    case 3:
    default:
      return "grid-cols-3";
  }
}

function BenefitIcon({
  item,
  compact,
}: {
  item: AuthBenefitItem;
  compact: boolean;
}) {
  if (item.customIcon) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex items-center justify-center",
          item.iconClassName,
        )}
      >
        {item.customIcon}
      </span>
    );
  }

  const Icon = item.icon ?? ShieldCheck;

  return (
    <Icon
      aria-hidden="true"
      className={cn(
        compact ? "size-5" : "size-6",
        item.iconClassName,
      )}
      strokeWidth={2}
    />
  );
}

function BenefitItem({
  item,
  variant,
  itemClassName,
}: {
  item: AuthBenefitItem;
  variant: NonNullable<BenefitsSectionProps["variant"]>;
  itemClassName?: string;
}) {
  const isCompact = variant === "compact";
  const isCard = variant === "card";

  return (
    <article
      className={cn(
        [
          "group min-w-0",
          "transition duration-200",
        ],
        isCard
          ? [
              "rounded-[18px]",
              "border border-slate-200",
              "bg-white",
              "px-4 py-5",
              "shadow-[0_8px_24px_rgba(15,23,42,0.05)]",
              "hover:-translate-y-0.5",
              "hover:border-violet-200",
              "hover:shadow-[0_12px_30px_rgba(79,70,229,0.08)]",
            ]
          : "flex flex-col items-center text-center",
        itemClassName,
      )}
    >
      <div
        className={cn(
          [
            "flex shrink-0 items-center justify-center",
            "rounded-full",
            "transition-transform duration-200",
            "group-hover:scale-[1.04]",
          ],
          isCompact ? "size-11" : "size-14",
          item.iconContainerClassName ??
            "bg-violet-100 text-violet-700",
        )}
      >
        <BenefitIcon
          item={item}
          compact={isCompact}
        />
      </div>

      <div
        className={cn(
          "min-w-0",
          isCard ? "mt-4" : isCompact ? "mt-2.5" : "mt-3",
        )}
      >
        <h3
          className={cn(
            [
              "font-bold",
              "tracking-[-0.01em]",
              "text-slate-950",
            ],
            isCompact
              ? "text-[11px] leading-4"
              : "text-[12px] leading-4 min-[380px]:text-[13px]",
          )}
        >
          {item.title}
        </h3>

        <p
          className={cn(
            "text-slate-500",
            isCompact
              ? "mt-1 text-[9px] leading-[15px]"
              : "mt-1.5 text-[10px] leading-4 min-[380px]:text-[11px]",
          )}
        >
          {item.description}
        </p>
      </div>
    </article>
  );
}

export function BenefitsSection({
  items = DEFAULT_BENEFITS,
  title = "Why bank with Novera?",
  description =
    "Secure, fast and reliable digital banking designed for your everyday financial needs.",
  showHeading = false,
  variant = "default",
  columns = 3,
  className,
  gridClassName,
  itemClassName,
}: BenefitsSectionProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={
        showHeading
          ? "auth-benefits-title"
          : undefined
      }
      className={cn("w-full", className)}
    >
      {showHeading ? (
        <div className="mx-auto mb-6 max-w-[340px] text-center">
          <h2
            id="auth-benefits-title"
            className="text-[20px] font-extrabold tracking-[-0.025em] text-slate-950"
          >
            {title}
          </h2>

          <p className="mt-2 text-[12px] leading-5 text-slate-500">
            {description}
          </p>
        </div>
      ) : null}

      <div
        className={cn(
          [
            "grid",
            getColumnsClass(columns),
            variant === "compact"
              ? "gap-2"
              : "gap-3",
          ],
          gridClassName,
        )}
      >
        {items.map((item) => (
          <BenefitItem
            key={item.id}
            item={item}
            variant={variant}
            itemClassName={itemClassName}
          />
        ))}
      </div>
    </section>
  );
}

export default BenefitsSection;
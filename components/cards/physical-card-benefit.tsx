import type {
  LucideIcon,
} from "lucide-react";

type PhysicalCardBenefitProps = Readonly<{
  label: string;
  icon: LucideIcon;
}>;

export default function PhysicalCardBenefit({
  label,
  icon: Icon,
}: PhysicalCardBenefitProps) {
  return (
    <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
      <span className="flex size-7 items-center justify-center rounded-full bg-violet-50 text-violet-600">
        <Icon
          className="size-3.5"
          aria-hidden="true"
        />
      </span>

      {label}
    </div>
  );
}

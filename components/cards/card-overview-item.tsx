import type {
  LucideIcon,
} from "lucide-react";

type CardOverviewItemProps = Readonly<{
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  backgroundClassName: string;
}>;

export default function CardOverviewItem({
  label,
  value,
  icon: Icon,
  iconClassName,
  backgroundClassName,
}: CardOverviewItemProps) {
  return (
    <div className="min-w-0 text-center">
      <span
        className={`mx-auto flex size-11 items-center justify-center rounded-2xl ${backgroundClassName}`}
      >
        <Icon
          className={`size-5 ${iconClassName}`}
          aria-hidden="true"
        />
      </span>

      <p className="mt-3 text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 truncate text-sm font-bold text-slate-950">
        {value}
      </p>
    </div>
  );
}

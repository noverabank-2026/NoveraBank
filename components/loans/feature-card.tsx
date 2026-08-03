import type {
  LucideIcon,
} from "lucide-react";

type FeatureCardProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  accent?: "VIOLET" | "BLUE" | "GREEN" | "AMBER";
};

const ACCENTS = {
  VIOLET: "bg-violet-50 text-violet-700",
  BLUE: "bg-blue-50 text-blue-700",
  GREEN: "bg-emerald-50 text-emerald-700",
  AMBER: "bg-amber-50 text-amber-700",
} as const;

export default function FeatureCard({
  title,
  description,
  icon: Icon,
  accent = "VIOLET",
}: FeatureCardProps) {
  return (
    <article className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
      <span
        className={[
          "inline-flex size-11 items-center justify-center rounded-2xl",
          ACCENTS[accent],
        ].join(" ")}
      >
        <Icon
          className="size-5"
          aria-hidden="true"
        />
      </span>

      <h3 className="mt-4 text-sm font-black text-slate-950">
        {title}
      </h3>

      <p className="mt-1 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </article>
  );
}

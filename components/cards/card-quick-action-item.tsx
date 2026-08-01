"use client";

import type {
  LucideIcon,
} from "lucide-react";
import {
  useRouter,
} from "next/navigation";

export type CardQuickAction = {
  label: string;
  href: string;
  icon: LucideIcon;
  backgroundClassName: string;
};

type CardQuickActionItemProps = Readonly<{
  action: CardQuickAction;
}>;

export default function CardQuickActionItem({
  action,
}: CardQuickActionItemProps) {
  const router = useRouter();
  const Icon = action.icon;

  return (
    <button
      type="button"
      onClick={() =>
        router.push(action.href)
      }
      className="group flex min-w-0 flex-col items-center gap-2 rounded-2xl px-1 py-2 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
    >
      <span
        className={`flex size-13 items-center justify-center rounded-full text-white shadow-lg transition duration-200 group-hover:-translate-y-0.5 ${action.backgroundClassName}`}
      >
        <Icon
          className="size-5"
          aria-hidden="true"
        />
      </span>

      <span className="text-[11px] font-semibold leading-4 text-slate-100">
        {action.label}
      </span>
    </button>
  );
}
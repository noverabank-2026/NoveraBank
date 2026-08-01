"use client";

import {
  Gauge,
  LockKeyhole,
  Settings,
  UnlockKeyhole,
} from "lucide-react";
import {
  useRouter,
} from "next/navigation";

type CardDetailsActionsProps = Readonly<{
  cardId: string;
  locked: boolean;
}>;

export default function CardDetailsActions({
  cardId,
  locked,
}: CardDetailsActionsProps) {
  const router = useRouter();

  const actions = [
    {
      label: locked
        ? "Unlock Card"
        : "Lock Card",
      icon: locked
        ? UnlockKeyhole
        : LockKeyhole,
      href: `/cards/lock?card=${encodeURIComponent(
        cardId,
      )}`,
    },
    {
      label: "Settings",
      icon: Settings,
      href: `/cards/settings?card=${encodeURIComponent(
        cardId,
      )}`,
    },
    {
      label: "Limits",
      icon: Gauge,
      href: `/cards/limits?card=${encodeURIComponent(
        cardId,
      )}`,
    },
  ];

  return (
    <section className="grid grid-cols-3 gap-3">
      {actions.map((action) => {
        const Icon = action.icon;

        return (
          <button
            key={action.label}
            type="button"
            onClick={() =>
              router.push(action.href)
            }
            className="flex min-h-24 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-4 text-center shadow-sm transition hover:border-violet-200 hover:bg-violet-50"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-violet-50 text-violet-600">
              <Icon
                className="size-5"
                aria-hidden="true"
              />
            </span>

            <span className="text-xs font-bold text-slate-800">
              {action.label}
            </span>
          </button>
        );
      })}
    </section>
  );
}

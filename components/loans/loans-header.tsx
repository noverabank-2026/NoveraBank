"use client";

import {
  Bell,
  ChevronLeft,
  HelpCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";

type LoansHeaderProps = {
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  unreadNotifications?: number;
  onNotificationsClick?: () => void;
  onHelpClick?: () => void;
};

export default function LoansHeader({
  title = "Loans",
  subtitle = "Manage your loans and track your applications",
  showBackButton = false,
  unreadNotifications = 0,
  onNotificationsClick,
  onHelpClick,
}: LoansHeaderProps) {
  const router = useRouter();

  return (
    <header className="w-full bg-white px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="mx-auto flex w-full max-w-md items-center gap-3">
        {showBackButton ? (
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <ChevronLeft
              className="size-5"
              aria-hidden="true"
            />
          </button>
        ) : null}

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-black tracking-tight text-slate-950">
            {title}
          </h1>

          <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-500">
            {subtitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onHelpClick}
            aria-label="Open loan support"
            className="inline-flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <HelpCircle
              className="size-5"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onNotificationsClick}
            aria-label={
              unreadNotifications > 0
                ? `${unreadNotifications} unread notifications`
                : "Open notifications"
            }
            className="relative inline-flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <Bell
              className="size-5"
              aria-hidden="true"
            />

            {unreadNotifications > 0 ? (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 inline-flex min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-black leading-4 text-white"
              >
                {unreadNotifications > 9
                  ? "9+"
                  : unreadNotifications}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  );
}

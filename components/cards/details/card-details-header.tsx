"use client";

import {
  ArrowLeft,
  MoreVertical,
} from "lucide-react";
import {
  useRouter,
} from "next/navigation";

type CardDetailsHeaderProps = Readonly<{
  title?: string;
  subtitle?: string;
  onMenuClick?: () => void;
}>;

export default function CardDetailsHeader({
  title = "Card Details",
  subtitle = "Manage your card securely",
  onMenuClick,
}: CardDetailsHeaderProps) {
  const router = useRouter();

  return (
    <header className="flex items-center justify-between gap-4 px-5 pt-[max(1rem,env(safe-area-inset-top))]">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Go back"
        className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        <ArrowLeft
          className="size-5"
          aria-hidden="true"
        />
      </button>

      <div className="min-w-0 flex-1 text-center">
        <h1 className="truncate text-xl font-bold text-white">
          {title}
        </h1>

        <p className="mt-1 truncate text-sm text-white/65">
          {subtitle}
        </p>
      </div>

      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open card menu"
        className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        <MoreVertical
          className="size-5"
          aria-hidden="true"
        />
      </button>
    </header>
  );
}

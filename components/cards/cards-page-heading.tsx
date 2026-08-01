import {
  Bell,
} from "lucide-react";
import Link from "next/link";

type CardsPageHeadingProps = Readonly<{
  unreadCount?: number;
}>;

export default function CardsPageHeading({
  unreadCount = 0,
}: CardsPageHeadingProps) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-[max(1rem,env(safe-area-inset-top))]">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Cards
        </h1>

        <p className="mt-1 text-sm text-white/65">
          Manage your cards and payments
        </p>
      </div>

      <Link
        href="/notifications"
        aria-label="Open notifications"
        className="relative flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/15"
      >
        <Bell
          className="size-5"
          aria-hidden="true"
        />

        {unreadCount > 0 ? (
          <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-violet-500 ring-2 ring-slate-950" />
        ) : null}
      </Link>
    </div>
  );
}

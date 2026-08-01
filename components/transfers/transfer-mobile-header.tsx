"use client";

import { ArrowLeft, History } from "lucide-react";
import { useRouter } from "next/navigation";

type TransferMobileHeaderProps = Readonly<{
  title?: string;
  subtitle?: string;
}>;

export default function TransferMobileHeader({
  title = "Transfer",
  subtitle = "Send money instantly",
}: TransferMobileHeaderProps) {
  const router = useRouter();

  return (
    <header className="flex items-start justify-between gap-4 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-white">
      <button
        type="button"
        onClick={() => router.back()}
        className="mt-1 flex size-11 items-center justify-center rounded-2xl text-white/90 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        aria-label="Go back"
      >
        <ArrowLeft className="size-6" aria-hidden="true" />
      </button>

      <div className="min-w-0 flex-1 text-center">
        <h1 className="text-[30px] font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm font-medium text-white/70">{subtitle}</p>
      </div>

      <button
        type="button"
        onClick={() => router.push("/transfers/history")}
        className="mt-1 flex size-11 items-center justify-center rounded-2xl text-white/90 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        aria-label="View transfer history"
      >
        <History className="size-6" aria-hidden="true" />
      </button>
    </header>
  );
}

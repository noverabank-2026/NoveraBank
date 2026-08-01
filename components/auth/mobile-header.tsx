"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";

type MobileHeaderProps = {
  title: string;
  subtitle?: string;
  backHref?: string;
  showBackButton?: boolean;
};

export function MobileHeader({
  title,
  subtitle,
  backHref = "/",
  showBackButton = true,
}: MobileHeaderProps) {
  return (
    <header className="relative overflow-hidden bg-[#030B1F] px-5 pb-8 pt-[max(env(safe-area-inset-top),20px)] text-white">
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-600/15 blur-3xl" />

        <div className="absolute right-0 top-24 h-60 w-60 rounded-full bg-violet-600/10 blur-3xl" />

        <div className="absolute bottom-0 left-0 h-44 w-full bg-gradient-to-t from-[#06142d] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[430px]">
        <div className="relative flex h-12 items-center justify-center">
          {showBackButton ? (
            <Link
              href={backHref}
              aria-label="Go back"
              className={cn(
                "absolute left-0 flex h-11 w-11 items-center justify-center",
                "rounded-full",
                "transition-colors",
                "hover:bg-white/10",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-white",
              )}
            >
              <ArrowLeft className="h-6 w-6" />
            </Link>
          ) : null}

          <Image
            src="/logo.png"
            alt="Novera Bank"
            width={210}
            height={58}
            priority
            className="h-auto w-[170px] object-contain"
          />
        </div>

        <div className="mt-7 text-center">
          <h1 className="text-[38px] font-bold leading-tight tracking-[-0.03em]">
            {title}
          </h1>

          {subtitle ? (
            <p className="mx-auto mt-3 max-w-[320px] text-[16px] leading-7 text-slate-300">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
    </header>
  );
}
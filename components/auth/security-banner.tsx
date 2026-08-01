import {
  BadgeCheck,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";

type SecurityBannerProps = {
  title?: string;
  description?: string;
  eyebrow?: string;
  variant?: "default" | "compact";
  className?: string;
};

export function SecurityBanner({
  title = "Your security is our priority",
  description = "Your personal and banking information is protected with bank-level encryption and secure authentication.",
  eyebrow = "Protected access",
  variant = "default",
  className,
}: SecurityBannerProps) {
  const isCompact = variant === "compact";

  return (
    <section
      aria-labelledby="security-banner-title"
      className={cn(
        [
          "relative overflow-hidden",
          "border border-violet-100",
          "bg-[linear-gradient(135deg,#F8F5FF_0%,#F4F7FF_55%,#F8FBFF_100%)]",
          "shadow-[0_8px_24px_rgba(79,70,229,0.06)]",
        ],
        isCompact
          ? "rounded-[16px] px-3.5 py-3"
          : "rounded-[18px] px-4 py-4",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full bg-violet-200/25 blur-2xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 left-1/3 size-24 rounded-full bg-blue-200/20 blur-2xl"
      />

      <div className="relative flex items-start gap-3">
        <div
          className={cn(
            [
              "relative flex shrink-0 items-center justify-center",
              "rounded-full",
              "bg-[linear-gradient(145deg,#E9E2FF_0%,#DDE8FF_100%)]",
              "text-violet-700",
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]",
            ],
            isCompact ? "size-10" : "size-12",
          )}
        >
          <ShieldCheck
            aria-hidden="true"
            className={isCompact ? "size-5" : "size-6"}
            strokeWidth={2}
          />

          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white"
          >
            <BadgeCheck
              className="size-2.5"
              strokeWidth={2.5}
            />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p
              className={cn(
                [
                  "font-semibold uppercase tracking-[0.08em]",
                  "text-violet-700",
                ],
                isCompact
                  ? "text-[9px] leading-3"
                  : "text-[10px] leading-4",
              )}
            >
              {eyebrow}
            </p>

            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-violet-300"
            />

            <div className="inline-flex items-center gap-1 text-[9px] font-medium text-slate-500">
              <LockKeyhole
                aria-hidden="true"
                className="size-3"
                strokeWidth={1.9}
              />

              <span>Encrypted connection</span>
            </div>
          </div>

          <h2
            id="security-banner-title"
            className={cn(
              "font-bold tracking-[-0.01em] text-slate-950",
              isCompact
                ? "mt-1 text-[13px] leading-5"
                : "mt-1.5 text-[14px] leading-5",
            )}
          >
            {title}
          </h2>

          <p
            className={cn(
              "text-slate-600",
              isCompact
                ? "mt-1 text-[10px] leading-4"
                : "mt-1.5 text-[11px] leading-5",
            )}
          >
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}

export default SecurityBanner;
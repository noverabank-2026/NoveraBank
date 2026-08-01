import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

type SecureBannerProps = {
  message?: string;
  className?: string;
};

export function SecureBanner({
  message = "Your data is 100% secure with bank-level encryption",
  className,
}: SecureBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        [
          "flex w-full items-center justify-center gap-2.5",
          "rounded-[16px]",
          "border border-violet-100",
          "bg-white",
          "px-4 py-3.5",
          "text-center",
          "shadow-[0_8px_24px_rgba(15,23,42,0.05)]",
        ],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={[
          "flex size-8 shrink-0 items-center justify-center",
          "rounded-full",
          "bg-violet-50",
          "text-violet-600",
        ].join(" ")}
      >
        <ShieldCheck
          className="size-[18px]"
          strokeWidth={2}
        />
      </span>

      <p className="text-[13px] font-medium leading-5 text-slate-600 min-[390px]:text-[14px]">
        {message}
      </p>
    </div>
  );
}
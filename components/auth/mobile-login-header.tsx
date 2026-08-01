"use client";

import {
  ArrowLeft,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";

type MobileLoginHeaderProps = {
  title?: string;
  description?: string;
  logoSrc?: string;
  logoAlt?: string;
  brandName?: string;
  homeHref?: string;
  backHref?: string;
  showBackButton?: boolean;
  showSecurityBadge?: boolean;
  securityLabel?: string;
  className?: string;
};

function LoginLockIllustration() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-9 right-3 z-10 h-[132px] w-[142px] min-[380px]:right-5"
    >
      <div className="absolute bottom-0 left-1/2 h-[48px] w-[120px] -translate-x-1/2 rounded-[50%] bg-gradient-to-b from-blue-200/90 via-blue-400/80 to-indigo-600/80 shadow-[0_20px_42px_rgba(44,35,255,0.38)]" />

      <div className="absolute bottom-[17px] left-1/2 h-[26px] w-[112px] -translate-x-1/2 rounded-[45%] bg-white/20 blur-[1px]" />

      <div className="absolute bottom-[34px] left-1/2 flex size-[82px] -translate-x-1/2 items-center justify-center rounded-[24px] bg-gradient-to-br from-blue-500 via-indigo-600 to-fuchsia-600 shadow-[0_18px_38px_rgba(77,45,255,0.58)]">
        <div className="absolute -top-[42px] left-1/2 h-[58px] w-[58px] -translate-x-1/2 rounded-t-[30px] border-[10px] border-b-0 border-blue-400 shadow-[0_0_22px_rgba(68,140,255,0.48)]" />

        <div className="absolute inset-[6px] rounded-[19px] bg-gradient-to-br from-white/16 to-transparent" />

        <LockKeyhole
          className="relative size-9 text-white"
          strokeWidth={2.3}
        />
      </div>
    </div>
  );
}

function DecorativeWaves() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[165px] overflow-hidden opacity-80"
    >
      <div className="absolute -left-[110px] top-[46px] h-[82px] w-[390px] rotate-[8deg] rounded-[50%] border-t border-blue-500/30 shadow-[0_-10px_34px_rgba(0,110,255,0.2)]" />

      <div className="absolute -left-[20px] top-[73px] h-[95px] w-[430px] -rotate-[5deg] rounded-[50%] border-t border-violet-500/25 shadow-[0_-10px_38px_rgba(100,45,255,0.18)]" />

      <div className="absolute left-[120px] top-[88px] h-[72px] w-[320px] rotate-[3deg] rounded-[50%] border-t border-cyan-400/20" />
    </div>
  );
}

export function MobileLoginHeader({
  title = "Log In",
  description = "Welcome back! Please enter your details.",
  logoSrc = "/logo.png",
  logoAlt = "Novera Bank",
  brandName = "NOVERA",
  homeHref = "/",
  backHref,
  showBackButton = true,
  showSecurityBadge = true,
  securityLabel = "Secure Banking",
  className,
}: MobileLoginHeaderProps) {
  const router = useRouter();

  function handleBack(): void {
    if (backHref) {
      router.push(backHref);
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.history.length > 1
    ) {
      router.back();
      return;
    }

    router.push("/");
  }

  return (
    <header
      className={cn(
        [
          "relative min-h-[360px] overflow-hidden",
          "bg-[radial-gradient(circle_at_82%_68%,rgba(78,50,255,0.3),transparent_30%),linear-gradient(155deg,#02091F_0%,#061435_56%,#02071A_100%)]",
          "px-4 pb-16",
          "pt-[max(18px,env(safe-area-inset-top))]",
          "text-white",
          "min-[380px]:px-5",
        ],
        className,
      )}
    >
      <DecorativeWaves />

      <div className="relative z-20 flex min-h-12 items-center justify-between">
        {showBackButton ? (
          <button
            type="button"
            aria-label="Go back"
            onClick={handleBack}
            className={[
              "flex size-11 shrink-0 items-center justify-center",
              "rounded-full text-white",
              "transition-colors duration-200",
              "hover:bg-white/10",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-white/70",
            ].join(" ")}
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-7"
              strokeWidth={2}
            />
          </button>
        ) : (
          <div
            aria-hidden="true"
            className="size-11 shrink-0"
          />
        )}

        <Link
          href={homeHref}
          aria-label={`${brandName} home`}
          className={[
            "absolute left-1/2",
            "flex -translate-x-1/2 items-center gap-2.5",
            "rounded-xl",
            "focus-visible:outline-none",
            "focus-visible:ring-2",
            "focus-visible:ring-white/70",
          ].join(" ")}
        >
          <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 via-cyan-400 to-green-400 shadow-[0_8px_24px_rgba(23,134,255,0.35)]">
            <Image
              src={logoSrc}
              alt={logoAlt}
              width={44}
              height={44}
              priority
              className="size-11 object-contain"
            />
          </span>

          <span className="text-[20px] font-extrabold tracking-[0.08em] min-[380px]:text-[21px]">
            {brandName}
          </span>
        </Link>

        {showSecurityBadge ? (
          <div className="flex shrink-0 items-center gap-2 text-[10px] font-medium leading-3 text-white/90 min-[380px]:text-[11px]">
            <ShieldCheck
              aria-hidden="true"
              className="size-7 text-slate-300"
              strokeWidth={1.8}
            />

            <span className="max-w-[62px]">
              {securityLabel}
            </span>
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="size-11 shrink-0"
          />
        )}
      </div>

      <div className="relative z-20 mt-7 text-center">
        <h1 className="text-[35px] font-extrabold leading-none tracking-[-0.035em] min-[390px]:text-[38px]">
          {title}
        </h1>

        <p className="mx-auto mt-3 max-w-[310px] text-[14px] leading-6 text-white/90 min-[390px]:text-[15px]">
          {description}
        </p>
      </div>

      <LoginLockIllustration />
    </header>
  );
}

export default MobileLoginHeader;
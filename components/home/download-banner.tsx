import Link from "next/link";
import {
  Apple,
  Play,
  Smartphone,
} from "lucide-react";

type StoreBadgeProps = {
  href: string;
  storeName: string;
  eyebrow: string;
  icon: "apple" | "play";
  ariaLabel: string;
};

function StoreBadge({
  href,
  storeName,
  eyebrow,
  icon,
  ariaLabel,
}: StoreBadgeProps) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={[
        "group inline-flex min-w-0 items-center gap-2.5",
        "rounded-[11px] border border-white/15",
        "bg-black px-3 py-2.5 text-white",
        "shadow-[0_8px_20px_rgba(0,0,0,0.18)]",
        "transition duration-200",
        "hover:-translate-y-0.5 hover:bg-slate-950",
        "focus-visible:outline-none",
        "focus-visible:ring-2",
        "focus-visible:ring-white",
        "focus-visible:ring-offset-2",
        "focus-visible:ring-offset-[#09145a]",
      ].join(" ")}
    >
      <span className="flex size-8 shrink-0 items-center justify-center">
        {icon === "apple" ? (
          <Apple
            aria-hidden="true"
            className="size-7 fill-white text-white"
            strokeWidth={1.6}
          />
        ) : (
          <span className="relative flex size-7 items-center justify-center overflow-hidden">
            <Play
              aria-hidden="true"
              className="size-7 fill-white text-white"
              strokeWidth={1.5}
            />
          </span>
        )}
      </span>

      <span className="min-w-0 text-left">
        <span className="block text-[8px] font-medium uppercase leading-none tracking-[0.08em] text-white/80">
          {eyebrow}
        </span>

        <span className="mt-1 block whitespace-nowrap text-[13px] font-semibold leading-none tracking-[-0.01em]">
          {storeName}
        </span>
      </span>
    </Link>
  );
}

export function DownloadBanner() {
  return (
    <section
      aria-labelledby="download-banner-title"
      className="w-full pt-2"
    >
      <div
        className={[
          "relative overflow-hidden rounded-[24px]",
          "bg-gradient-to-br from-[#12205f] via-[#111d7e] to-[#6a21c9]",
          "px-5 py-6 text-white",
          "shadow-[0_16px_40px_rgba(40,37,140,0.24)]",
        ].join(" ")}
      >
        <div className="pointer-events-none absolute -right-10 -top-14 size-44 rounded-full bg-blue-400/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-10 size-48 rounded-full bg-fuchsia-500/25 blur-3xl" />

        <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-white/12 text-white ring-1 ring-white/15">
              <Smartphone
                aria-hidden="true"
                className="size-6"
                strokeWidth={1.9}
              />
            </div>

            <h2
              id="download-banner-title"
              className="text-[23px] font-bold leading-tight tracking-[-0.025em]"
            >
              Bank on the go
            </h2>

            <p className="mt-3 max-w-[220px] text-[13px] leading-5 text-indigo-100">
              Download the Novera Bank app and manage your finances anytime,
              anywhere.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2">
            <StoreBadge
              href="#"
              ariaLabel="Download Novera Bank on the App Store"
              eyebrow="Download on the"
              storeName="App Store"
              icon="apple"
            />

            <StoreBadge
              href="#"
              ariaLabel="Get Novera Bank on Google Play"
              eyebrow="Get it on"
              storeName="Google Play"
              icon="play"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
import Image from "next/image";
import Link from "next/link";
import { Bell, ShieldCheck } from "lucide-react";

export function HomeHero() {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate w-full overflow-hidden bg-[#010817] text-white"
    >
      {/* Background effects */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-24 top-20 size-72 rounded-full bg-blue-700/25 blur-[90px]" />

        <div className="absolute bottom-[-90px] right-[-30px] size-80 rounded-full bg-violet-600/40 blur-[100px]" />

        <div className="absolute bottom-16 left-[36%] size-56 rounded-full bg-emerald-500/30 blur-[85px]" />

        <div className="absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-[#020817] via-[#020817]/80 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#07152e]/90 to-transparent" />
      </div>

      <div
        className={[
          "relative z-20 w-full",
          "px-6 pb-[92px] pt-7",
          "min-[390px]:px-7",
          "min-[430px]:px-8",
        ].join(" ")}
      >
        {/* Header */}
        <header className="flex w-full items-center justify-between">
          <Link
            href="/"
            aria-label="Novera Bank home"
            className={[
              "inline-flex shrink-0 items-center",
              "rounded-xl",
              "transition-opacity duration-200",
              "hover:opacity-90",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-white",
            ].join(" ")}
          >
            <Image
              src="/logo.png"
              alt="Novera Bank"
              width={190}
              height={56}
              priority
              className={[
                "h-auto w-[142px]",
                "object-contain object-left",
                "min-[390px]:w-[152px]",
                "min-[430px]:w-[160px]",
              ].join(" ")}
            />
          </Link>

          <Link
            href="/profile"
            aria-label="Open notifications"
            className={[
              "relative flex size-10 shrink-0",
              "items-center justify-center",
              "rounded-full text-white",
              "transition-colors duration-200",
              "hover:bg-white/10",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-white",
            ].join(" ")}
          >
            <Bell
              aria-hidden="true"
              className="size-[25px]"
              strokeWidth={1.8}
            />

            <span
              aria-hidden="true"
              className={[
                "absolute right-[3px] top-[3px]",
                "size-[10px] rounded-full",
                "border-2 border-[#010817]",
                "bg-violet-500",
              ].join(" ")}
            />
          </Link>
        </header>

        {/* Hero body */}
        <div
          className={[
            "relative mt-9",
            "min-h-[500px]",
            "min-[390px]:min-h-[525px]",
            "min-[430px]:min-h-[545px]",
          ].join(" ")}
        >
          {/* Text content */}
          <div className="relative z-30 w-[55%] max-w-[224px]">
            <h1
              id="home-hero-title"
              className={[
                "text-[31px] font-bold",
                "leading-[1.1]",
                "tracking-[-0.035em]",
                "text-white",
                "min-[360px]:text-[33px]",
                "min-[390px]:text-[35px]",
                "min-[430px]:text-[37px]",
              ].join(" ")}
            >
              Banking
              <br />
              Without Limits
            </h1>

            <p
              className={[
                "mt-4 text-[13px]",
                "leading-[1.7] text-slate-200",
                "min-[390px]:text-[14px]",
                "min-[430px]:text-[15px]",
              ].join(" ")}
            >
              Manage your money, make payments and access loans anytime,
              anywhere in the world.
            </p>

            <div className="mt-6 space-y-3">
              <Link
                href="/register"
                className={[
                  "flex h-[49px] w-full",
                  "items-center justify-center",
                  "rounded-[13px]",
                  "bg-gradient-to-r",
                  "from-[#118dff]",
                  "via-[#5261ff]",
                  "to-[#b937e6]",
                  "px-3",
                  "text-[13px] font-semibold text-white",
                  "shadow-[0_12px_30px_rgba(54,82,255,0.28)]",
                  "transition duration-200",
                  "hover:-translate-y-0.5",
                  "hover:brightness-110",
                  "focus-visible:outline-none",
                  "focus-visible:ring-2",
                  "focus-visible:ring-blue-400",
                ].join(" ")}
              >
                Open Account
              </Link>

              <Link
                href="/login"
                className={[
                  "flex h-[49px] w-full",
                  "items-center justify-center",
                  "rounded-[13px]",
                  "border border-slate-400/80",
                  "bg-[#010817]/35",
                  "px-3",
                  "text-[13px] font-semibold text-white",
                  "backdrop-blur-sm",
                  "transition duration-200",
                  "hover:-translate-y-0.5",
                  "hover:border-white",
                  "hover:bg-white/10",
                  "focus-visible:outline-none",
                  "focus-visible:ring-2",
                  "focus-visible:ring-white",
                ].join(" ")}
              >
                Log In
              </Link>
            </div>

            <div
              className={[
                "mt-5 flex items-center gap-2.5",
                "text-[11px] text-slate-200",
                "min-[390px]:text-[12px]",
                "min-[430px]:text-[13px]",
              ].join(" ")}
            >
              <ShieldCheck
                aria-hidden="true"
                className="size-[22px] shrink-0"
                strokeWidth={1.8}
              />

              <span className="whitespace-nowrap">
                Secure. Reliable. Global.
              </span>
            </div>
          </div>

          {/* Animated phone */}
          <div
            aria-hidden="true"
            className={[
              "novera-phone-float",
              "pointer-events-none absolute",
              "right-[-49px] top-[-17px]",
              "z-20",
              "h-[405px] w-[245px]",
              "min-[360px]:right-[-46px]",
              "min-[360px]:h-[425px]",
              "min-[360px]:w-[260px]",
              "min-[390px]:right-[-45px]",
              "min-[390px]:top-[-20px]",
              "min-[390px]:h-[445px]",
              "min-[390px]:w-[275px]",
              "min-[430px]:right-[-42px]",
              "min-[430px]:h-[465px]",
              "min-[430px]:w-[290px]",
            ].join(" ")}
          >
            <div className="relative h-full w-full">
              <div className="absolute inset-[18%_10%_8%_12%] rounded-full bg-black/45 blur-[38px]" />

              <Image
                src="/images/home/hero-phone.png"
                alt=""
                fill
                priority
                sizes="(max-width: 359px) 245px, (max-width: 389px) 260px, (max-width: 429px) 275px, 290px"
                className={[
                  "relative z-10",
                  "object-contain object-center",
                  "drop-shadow-[0_28px_40px_rgba(0,0,0,0.55)]",
                ].join(" ")}
              />
            </div>
          </div>

          {/* Colored glow behind phone */}
          <div
            aria-hidden="true"
            className={[
              "pointer-events-none absolute",
              "bottom-[40px] right-[-40px]",
              "z-0 h-52 w-80",
              "rounded-full",
              "bg-gradient-to-r",
              "from-emerald-500/25",
              "via-blue-600/30",
              "to-violet-600/40",
              "blur-[60px]",
            ].join(" ")}
          />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white/[0.04] to-transparent"
      />
    </section>
  );
}
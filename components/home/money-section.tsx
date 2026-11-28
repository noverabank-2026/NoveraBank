import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function MoneySection() {
  return (
    <section
      aria-labelledby="money-section-title"
      className="w-full pt-2"
    >
      <div
        className={[
          "relative min-h-[316px] overflow-hidden",
          "rounded-[24px]",
          "border border-slate-100",
          "bg-[#f7f8fb]",
          "px-6 py-8",
          "shadow-[0_10px_35px_rgba(15,23,42,0.06)]",
        ].join(" ")}
      >
        {/* Decorative background lights */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-12 size-44 rounded-full bg-violet-200/35 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-8 size-40 rounded-full bg-blue-200/35 blur-3xl"
        />

        {/* Text content */}
        <div className="relative z-20 max-w-[178px]">
          <div className="mb-4 flex size-10 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm ring-1 ring-slate-100">
            <ShieldCheck
              aria-hidden="true"
              className="size-5"
              strokeWidth={2}
            />
          </div>

          <h2
            id="money-section-title"
            className={[
              "text-[29px] font-bold",
              "leading-[1.08]",
              "tracking-[-0.035em]",
              "text-slate-950",
              "min-[390px]:text-[30px]",
            ].join(" ")}
          >
            Your Money,
            <br />
            Your Way
          </h2>

          <p className="mt-4 text-[14px] leading-6 text-slate-600">
            Powerful tools, real-time insights and top-level security to help
            you take control of your financial life.
          </p>

          <Link
            href="/accounts"
            className={[
              "mt-6 inline-flex h-11 items-center justify-center",
              "rounded-[13px]",
              "bg-[#020817]",
              "px-6",
              "text-sm font-semibold text-white",
              "shadow-[0_10px_24px_rgba(2,8,23,0.18)]",
              "transition duration-200",
              "hover:-translate-y-0.5",
              "hover:bg-slate-800",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-blue-500",
              "focus-visible:ring-offset-2",
            ].join(" ")}
          >
            Learn More
          </Link>
        </div>

        {/* Novera cards image */}
        <div
          aria-hidden="true"
          className={[
            "pointer-events-none absolute",
            "bottom-[12px] right-[-40px]",
            "z-10",
            "h-[220px] w-[270px]",
            "min-[390px]:bottom-[10px]",
            "min-[390px]:right-[-36px]",
            "min-[390px]:h-[230px]",
            "min-[390px]:w-[285px]",
          ].join(" ")}
        >
          <div className="relative h-full w-full">
            <div className="absolute inset-x-[10%] bottom-[5%] h-[28%] rounded-full bg-slate-950/20 blur-[24px]" />

            <Image
              src="/images/home/novera-cards.png"
              alt=""
              fill
              sizes="285px"
              className={[
                "relative z-10",
                "object-contain",
                "object-center",
                "drop-shadow-[0_22px_34px_rgba(15,23,42,0.22)]",
              ].join(" ")}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
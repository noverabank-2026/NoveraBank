import {
  ArrowRight,
  Globe2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Link from "next/link";

import PhysicalCardBenefit from "@/components/cards/physical-card-benefit";
import PhysicalCardIllustration from "@/components/cards/physical-card-illustration";

export default function PhysicalCardBanner() {
  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid gap-5 sm:grid-cols-[1.25fr_0.75fr] sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-950">
            Order a Physical Card
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Get your card delivered to your address and start using it everywhere.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <PhysicalCardBenefit
              label="Worldwide accepted"
              icon={Globe2}
            />
            <PhysicalCardBenefit
              label="Secure delivery"
              icon={ShieldCheck}
            />
            <PhysicalCardBenefit
              label="Activate in minutes"
              icon={Zap}
            />
          </div>

          <Link
            href="/cards/order-physical"
            className="mt-5 inline-flex min-h-12 w-full items-center justify-between rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 text-sm font-bold text-white shadow-md transition hover:brightness-105"
          >
            Order Physical Card
            <ArrowRight
              className="size-4"
              aria-hidden="true"
            />
          </Link>
        </div>

        <PhysicalCardIllustration />
      </div>
    </section>
  );
}

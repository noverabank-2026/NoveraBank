import {
  BadgePercent,
  Clock3,
  RefreshCcw,
  ShieldCheck,
} from "lucide-react";

import FeatureCard from "@/components/loans/feature-card";

const FEATURES = [
  {
    title: "Quick Approval",
    description:
      "Simple application flow with clear status updates.",
    icon: Clock3,
    accent: "VIOLET" as const,
  },
  {
    title: "Low Interest",
    description:
      "Competitive indicative rates based on the selected product.",
    icon: BadgePercent,
    accent: "BLUE" as const,
  },
  {
    title: "Secure Process",
    description:
      "Protected application and identity verification workflow.",
    icon: ShieldCheck,
    accent: "GREEN" as const,
  },
  {
    title: "Flexible Terms",
    description:
      "Choose from the terms configured for each loan type.",
    icon: RefreshCcw,
    accent: "AMBER" as const,
  },
] as const;

export default function FeatureGrid() {
  return (
    <section aria-labelledby="loan-features-title">
      <div className="mb-3">
        <h2
          id="loan-features-title"
          className="text-base font-black text-slate-950"
        >
          Why Choose Novera Loans
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          A simple and secure digital loan experience.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {FEATURES.map((feature) => (
          <FeatureCard
            key={feature.title}
            title={feature.title}
            description={feature.description}
            icon={feature.icon}
            accent={feature.accent}
          />
        ))}
      </div>
    </section>
  );
}

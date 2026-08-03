import {
  Calculator,
  FileClock,
  FileText,
  Headphones,
} from "lucide-react";

import QuickActionCard from "@/components/loans/quick-action-card";

const ACTIONS = [
  {
    title: "Loan Calculator",
    description:
      "Estimate monthly payments and repayment totals.",
    href: "/loans/calculator",
    icon: Calculator,
    accent: "VIOLET" as const,
  },
  {
    title: "Payment History",
    description:
      "Review completed loan repayments.",
    href: "/loans/payment-history",
    icon: FileClock,
    accent: "BLUE" as const,
  },
  {
    title: "Documents",
    description:
      "View loan and application documents.",
    href: "/loans/documents",
    icon: FileText,
    accent: "GREEN" as const,
  },
  {
    title: "Support",
    description:
      "Get assistance with your loan.",
    href: "/loans/support",
    icon: Headphones,
    accent: "AMBER" as const,
  },
] as const;

export default function QuickActions() {
  return (
    <section aria-labelledby="loan-quick-actions-title">
      <div className="mb-3">
        <h2
          id="loan-quick-actions-title"
          className="text-base font-black text-slate-950"
        >
          Quick Actions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Access useful loan tools and services.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {ACTIONS.map((action) => (
          <QuickActionCard
            key={action.href}
            title={action.title}
            description={action.description}
            href={action.href}
            icon={action.icon}
            accent={action.accent}
          />
        ))}
      </div>
    </section>
  );
}

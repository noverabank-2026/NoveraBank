"use client";

import QuickActionItem from "@/components/dashboard/quick-action-item";
import { DASHBOARD_QUICK_ACTIONS } from "@/lib/dashboard/constants";

export default function QuickActions() {
  return (
    <section
      aria-label="Quick actions"
      className="px-5 pt-4"
    >
      <div className="grid grid-cols-5 gap-1 rounded-[26px] border border-white/5 bg-slate-900/95 px-2 py-4 shadow-xl">
        {DASHBOARD_QUICK_ACTIONS.map((item) => (
          <QuickActionItem
            key={item.label}
            item={item}
          />
        ))}
      </div>
    </section>
  );
}
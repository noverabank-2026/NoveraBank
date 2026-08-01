"use client";

import ServiceItem from "@/components/dashboard/service-item";
import { DASHBOARD_SERVICES } from "@/lib/dashboard/constants";

export default function ServicesGrid() {
  return (
    <section
      aria-label="Banking services"
      className="mx-5 mt-4 rounded-[26px] border border-slate-200 bg-white p-2 shadow-sm"
    >
      <div className="grid grid-cols-4 divide-x divide-slate-100">
        {DASHBOARD_SERVICES.map((item) => (
          <ServiceItem
            key={item.label}
            item={item}
          />
        ))}
      </div>
    </section>
  );
}
"use client";

import type {
  ReactNode,
} from "react";

type SettingsSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export default function SettingsSection({
  title,
  description,
  children,
}: SettingsSectionProps) {
  return (
    <section aria-labelledby={`settings-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="mb-3">
        <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-slate-500">
          {title}
        </h2>

        {description ? (
          <p className="mt-1 text-sm leading-6 text-slate-500">
            {description}
          </p>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm">
        {children}
      </div>
    </section>
  );
}

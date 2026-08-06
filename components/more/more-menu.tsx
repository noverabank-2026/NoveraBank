"use client";

import type { LucideIcon } from "lucide-react";
import MoreMenuItem from "./more-menu-item";

export interface MoreMenuEntry {
  title: string;
  href: string;
  icon: LucideIcon;
  danger?: boolean;
}

interface MoreMenuProps {
  items: MoreMenuEntry[];
}

export default function MoreMenu({ items }: MoreMenuProps) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="divide-y divide-slate-100">
        {items.map((item) => (
          <MoreMenuItem
            key={item.title}
            title={item.title}
            href={item.href}
            icon={item.icon}
            danger={item.danger}
          />
        ))}
      </div>
    </section>
  );
}

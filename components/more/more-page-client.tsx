"use client";

import {
  Bell,
  CreditCard,
  FileText,
  HelpCircle,
  Lock,
  LogOut,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";

import MoreHeader from "./more-header";
import MoreMenu from "./more-menu";

const items = [
  { title: "Profile", href: "/profile", icon: UserCircle2 },
  { title: "Security", href: "/security", icon: ShieldCheck },
  { title: "Notifications", href: "/notifications", icon: Bell },
  { title: "Cards", href: "/cards", icon: CreditCard },
  { title: "Documents", href: "/documents", icon: FileText },
  { title: "Privacy", href: "/privacy", icon: Lock },
  { title: "Help Center", href: "/support", icon: HelpCircle },
  { title: "Logout", href: "/logout", icon: LogOut, danger: true },
];

export default function MorePageClient() {
  return (
    <main className="min-h-full bg-slate-50 px-4 py-5 pb-28">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <MoreHeader />
        <MoreMenu items={items} />
      </div>
    </main>
  );
}

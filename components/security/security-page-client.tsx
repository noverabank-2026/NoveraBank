"use client";

import { KeyRound, ShieldCheck, Smartphone, History } from "lucide-react";
import SecurityHeader from "./security-header";
import SecurityCard from "./security-card";

export default function SecurityPageClient(){
  return (
    <main className="min-h-full bg-slate-50 px-4 py-5 pb-28">
      <div className="mx-auto max-w-4xl space-y-6">
        <SecurityHeader/>
        <div className="grid gap-4 sm:grid-cols-2">
          <SecurityCard title="Password" description="Manage your account password." icon={KeyRound}/>
          <SecurityCard title="Two-Factor Authentication" description="Protect your account with 2FA." icon={ShieldCheck}/>
          <SecurityCard title="Trusted Devices" description="Review devices with account access." icon={Smartphone}/>
          <SecurityCard title="Login History" description="View your recent sign-in activity." icon={History}/>
        </div>
      </div>
    </main>
  );
}

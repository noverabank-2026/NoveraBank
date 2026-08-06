"use client";

import {
  BookOpen,
  Mail,
  MessageCircleMore,
  Phone,
} from "lucide-react";

import SupportActionCard from "@/components/support/support-action-card";

type QuickSupportActionsProps = {
  liveChatAvailable: boolean;
};

export default function QuickSupportActions({
  liveChatAvailable,
}: QuickSupportActionsProps) {
  return (
    <section aria-labelledby="quick-support-title">
      <h2
        id="quick-support-title"
        className="text-lg font-bold text-slate-950"
      >
        How can we help you?
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SupportActionCard
          href={
            liveChatAvailable
              ? "/support/live-chat"
              : "/support/contact"
          }
          title="Live Chat"
          description={
            liveChatAvailable
              ? "Chat instantly with our support specialists."
              : "Live chat is unavailable. Leave us a support request."
          }
          icon={MessageCircleMore}
          accent="violet"
          badge={
            liveChatAvailable ? "Online" : "Offline"
          }
          prominent
        />

        <SupportActionCard
          href="/support/contact"
          title="Email Support"
          description="Send us a support request and we'll reply as soon as possible."
          icon={Mail}
          accent="blue"
        />

        <SupportActionCard
          href="/support/contact"
          title="Call Us"
          description="Speak directly with our customer support team."
          icon={Phone}
          accent="green"
        />

        <SupportActionCard
          href="/support/help-center"
          title="Help Center"
          description="Browse guides and support articles."
          icon={BookOpen}
          accent="orange"
        />
      </div>
    </section>
  );
}

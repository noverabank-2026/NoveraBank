"use client";

import {
  useState,
} from "react";

import ChatComposer from "@/components/support/live-chat/chat-composer";
import ChatMessageList from "@/components/support/live-chat/chat-message-list";
import EndChatDialog from "@/components/support/live-chat/end-chat-dialog";
import LiveChatHeader from "@/components/support/live-chat/live-chat-header";
import SupportAgentCard from "@/components/support/live-chat/support-agent-card";
import type {
  SupportMessageDto,
} from "@/lib/support/types";

type LiveChatClientProps = {
  initialMessages?: SupportMessageDto[];
  available?: boolean;
  agentName?: string;
  onSendMessage?: (input: {
    body: string;
    attachmentIds: string[];
  }) => Promise<SupportMessageDto | void>;
  onEndChat?: () => Promise<void> | void;
};

export default function LiveChatClient({
  initialMessages = [],
  available = false,
  agentName = "Novera Support",
  onSendMessage,
  onEndChat,
}: LiveChatClientProps) {
  const [messages, setMessages] =
    useState<SupportMessageDto[]>(initialMessages);
  const [sending, setSending] = useState(false);
  const [endDialogOpen, setEndDialogOpen] =
    useState(false);

  async function handleSend(input: {
    body: string;
    attachmentIds: string[];
  }) {
    if (!available || !onSendMessage) {
      throw new Error(
        "Live chat is not available. Please create a support request.",
      );
    }

    setSending(true);

    try {
      const created = await onSendMessage(input);

      if (created) {
        setMessages((current) => [
          ...current,
          created,
        ]);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-3xl flex-col">
        <LiveChatHeader
          onMenuClick={() => setEndDialogOpen(true)}
        />

        <div className="mt-5">
          <SupportAgentCard
            name={agentName}
            online={available}
            responseText={
              available
                ? "We typically reply in a few minutes."
                : "Create a support request and we will reply as soon as possible."
            }
          />
        </div>

        <section className="mt-5 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm">
          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            <ChatMessageList
              messages={messages}
              available={available}
            />
          </div>

          <ChatComposer
            disabled={!available || !onSendMessage}
            sending={sending}
            onSend={handleSend}
          />
        </section>
      </div>

      <EndChatDialog
        open={endDialogOpen}
        onClose={() => setEndDialogOpen(false)}
        onConfirm={async () => {
          if (!onEndChat) {
            return;
          }

          await onEndChat();
        }}
      />
    </main>
  );
}

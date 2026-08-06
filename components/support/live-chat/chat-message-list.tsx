"use client";

import {
  useEffect,
  useRef,
} from "react";

import ChatEmptyState from "@/components/support/live-chat/chat-empty-state";
import ChatMessageBubble from "@/components/support/live-chat/chat-message-bubble";
import ChatTypingIndicator from "@/components/support/live-chat/chat-typing-indicator";
import type {
  SupportMessageDto,
} from "@/lib/support/types";

type ChatMessageListProps = {
  messages: SupportMessageDto[];
  typing?: boolean;
  available?: boolean;
};

export default function ChatMessageList({
  messages,
  typing = false,
  available = false,
}: ChatMessageListProps) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages.length, typing]);

  if (messages.length === 0 && !typing) {
    return <ChatEmptyState available={available} />;
  }

  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <ChatMessageBubble
          key={message.id}
          message={message}
        />
      ))}

      {typing ? <ChatTypingIndicator /> : null}

      <div ref={endRef} />
    </div>
  );
}

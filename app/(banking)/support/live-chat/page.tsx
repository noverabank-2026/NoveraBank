import type {
  Metadata,
} from "next";

import LiveChatClient from "@/components/support/live-chat/live-chat-client";

export const metadata: Metadata = {
  title: "Live Chat | Novera Bank",
  description:
    "Contact Novera Bank Support through secure live chat.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * The current Prisma schema has no ChatSession model.
 * The page therefore renders the existing Live Chat interface in
 * unavailable mode without inventing a persistence model.
 */
export default function SupportLiveChatPage() {
  return (
    <LiveChatClient
      initialMessages={[]}
      available={false}
    />
  );
}

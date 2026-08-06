import type {
  Metadata,
} from "next";

import SupportContactForm from "@/components/support/contact/support-contact-form";

export const metadata: Metadata = {
  title: "Contact Support | Novera Bank",
  description:
    "Send a secure support request to Novera Bank.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function SupportContactPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <SupportContactForm />
    </main>
  );
}

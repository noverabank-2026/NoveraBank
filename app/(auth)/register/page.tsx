import type { Metadata } from "next";

import { MobileHeader } from "@/components/auth/mobile-header";
import { RegistrationForm } from "@/components/auth/registration-form";

export const metadata: Metadata = {
  title: "Create Account | Novera Bank",
  description:
    "Create your secure Novera Bank account and access modern international banking services.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function RegisterPage() {
  return (
    <main className="min-h-dvh bg-[#F4F7FB]">
      <div className="mx-auto min-h-dvh w-full max-w-[480px] bg-white shadow-[0_0_40px_rgba(15,23,42,0.08)]">
        <MobileHeader
          title="Create your account"
          subtitle="Open your Novera account securely in just a few minutes."
          backHref="/"
          showBackButton
        />

        <section
          aria-labelledby="registration-form-title"
          className="px-4 pt-5 pb-[max(24px,env(safe-area-inset-bottom))] min-[390px]:px-5"
        >
          <div className="sr-only">
            <h2 id="registration-form-title">
              Novera Bank registration form
            </h2>

            <p>
              Complete the form below to create your secure
              Novera Bank account.
            </p>
          </div>

          <RegistrationForm redirectTo="/verify-email" />
        </section>
      </div>
    </main>
  );
}
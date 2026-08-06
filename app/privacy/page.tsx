import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  ChevronRight,
  Cookie,
  Database,
  Eye,
  FileCheck2,
  Globe2,
  LockKeyhole,
  Mail,
  Scale,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Novera Bank",
  description:
    "Learn how Novera Bank collects, uses, protects and manages your personal information.",
  robots: {
    index: true,
    follow: true,
  },
};

const LAST_UPDATED = "August 5, 2026";
const SUPPORT_EMAIL = "support@my-novera.com";

type PrivacySection = {
  id: string;
  title: string;
  icon: LucideIcon;
  content: React.ReactNode;
};

const privacySections: PrivacySection[] = [
  {
    id: "information-we-collect",
    title: "Information We Collect",
    icon: Database,
    content: (
      <>
        <p>
          We collect information necessary to create and manage your
          Novera Bank account, provide banking services, protect your
          account and comply with applicable legal and regulatory
          obligations.
        </p>

        <p className="mt-4">
          The information we may collect includes:
        </p>

        <ul className="mt-3 space-y-2">
          <li>
            Personal identification information, including your name,
            date of birth, nationality and country of residence.
          </li>
          <li>
            Contact information, including your email address, telephone
            number and residential address.
          </li>
          <li>
            Identity verification information, including identity
            documents, photographs and verification results.
          </li>
          <li>
            Financial information, including account balances,
            transaction history, payment information and loan details.
          </li>
          <li>
            Technical information, including your IP address, device,
            browser, operating system and security logs.
          </li>
          <li>
            Communications you send to our customer support or compliance
            teams.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "How We Use Your Information",
    icon: Eye,
    content: (
      <>
        <p>
          We use your information only where necessary to operate,
          secure and improve Novera Bank services.
        </p>

        <ul className="mt-4 space-y-2">
          <li>Create, verify and maintain your account.</li>
          <li>Process deposits, withdrawals and transfers.</li>
          <li>Review loan applications and manage repayments.</li>
          <li>Issue and manage virtual or physical payment cards.</li>
          <li>Verify your identity and complete compliance checks.</li>
          <li>Detect and prevent fraud, misuse and unauthorized access.</li>
          <li>Send transaction, security and service notifications.</li>
          <li>Respond to customer support requests.</li>
          <li>Meet legal, regulatory and reporting requirements.</li>
        </ul>
      </>
    ),
  },
  {
    id: "legal-basis",
    title: "Legal Basis for Processing",
    icon: Scale,
    content: (
      <>
        <p>
          Depending on the service and your location, we process personal
          information based on one or more lawful grounds.
        </p>

        <ul className="mt-4 space-y-2">
          <li>
            Performance of a contract when information is required to
            provide your account and banking services.
          </li>
          <li>
            Compliance with legal obligations, including identity,
            anti-fraud and financial crime requirements.
          </li>
          <li>
            Legitimate interests in securing, maintaining and improving
            our services.
          </li>
          <li>
            Your consent where consent is specifically required.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "information-sharing",
    title: "How We Share Information",
    icon: Globe2,
    content: (
      <>
        <p>
          We do not sell your personal information. We may share limited
          information with trusted service providers and authorized
          parties where necessary.
        </p>

        <ul className="mt-4 space-y-2">
          <li>Payment and banking infrastructure providers.</li>
          <li>Identity verification and compliance providers.</li>
          <li>Technology, hosting, storage and security providers.</li>
          <li>Communication and customer support providers.</li>
          <li>
            Regulators, courts or public authorities where disclosure is
            legally required.
          </li>
          <li>
            Professional advisers, including legal, audit and compliance
            advisers.
          </li>
        </ul>

        <p className="mt-4">
          All service providers are expected to protect your information
          and use it only for authorized purposes.
        </p>
      </>
    ),
  },
  {
    id: "data-security",
    title: "Data Security",
    icon: LockKeyhole,
    content: (
      <>
        <p>
          We use administrative, technical and organizational safeguards
          designed to protect your personal information against loss,
          misuse, unauthorized access, alteration or disclosure.
        </p>

        <p className="mt-4">
          These measures may include encryption, access controls,
          monitoring, secure sessions, authentication controls and
          security logging.
        </p>

        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Novera Bank will never ask you to share your password, PIN,
            verification code or recovery information through email,
            telephone or live chat.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "data-retention",
    title: "Data Retention",
    icon: FileCheck2,
    content: (
      <>
        <p>
          We retain your personal information only for as long as
          necessary to provide services, maintain records, resolve
          disputes, prevent fraud and meet legal or regulatory
          requirements.
        </p>

        <p className="mt-4">
          Retention periods may vary depending on the type of information,
          the service involved and applicable legal obligations.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your Privacy Rights",
    icon: UserCheck,
    content: (
      <>
        <p>
          Depending on your country and applicable law, you may have the
          right to:
        </p>

        <ul className="mt-4 space-y-2">
          <li>Request access to your personal information.</li>
          <li>Request correction of inaccurate information.</li>
          <li>Request deletion of certain personal information.</li>
          <li>Request restriction of certain processing activities.</li>
          <li>Object to certain uses of your information.</li>
          <li>Request a portable copy of eligible information.</li>
          <li>Withdraw consent where processing is based on consent.</li>
          <li>Submit a complaint to an applicable data authority.</li>
        </ul>

        <p className="mt-4">
          Some requests may be limited where we must retain or process
          information to comply with legal, security or regulatory
          obligations.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and Similar Technologies",
    icon: Cookie,
    content: (
      <>
        <p>
          We may use cookies and similar technologies to keep you signed
          in, protect your session, remember preferences, understand
          service performance and improve your experience.
        </p>

        <p className="mt-4">
          Essential cookies may be required for authentication, security
          and core application functions.
        </p>
      </>
    ),
  },
  {
    id: "international-transfers",
    title: "International Data Transfers",
    icon: Building2,
    content: (
      <>
        <p>
          Novera Bank serves customers across Europe, North America and
          Asia. Your information may therefore be processed in countries
          other than your country of residence.
        </p>

        <p className="mt-4">
          Where required, we use appropriate safeguards intended to
          protect personal information during international transfers.
        </p>
      </>
    ),
  },
  {
    id: "policy-updates",
    title: "Changes to This Privacy Policy",
    icon: ShieldCheck,
    content: (
      <>
        <p>
          We may update this Privacy Policy when our services, legal
          obligations or data practices change.
        </p>

        <p className="mt-4">
          When changes are significant, we may notify you through the
          application, by email or through another appropriate channel.
          The latest version will always be available on this page.
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6 lg:py-10">
      <div className="mx-auto w-full max-w-4xl">
        <header className="flex items-center gap-3">
          <Link
            href="/settings"
            aria-label="Back to Settings"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Link>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
              Novera Bank
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              Privacy Policy
            </h1>
          </div>
        </header>

        <section className="relative mt-6 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#101b46] via-[#38217c] to-[#5967f2] p-6 text-white shadow-xl shadow-violet-200/50 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-20 size-52 rounded-full bg-blue-300/20 blur-3xl" />

          <div className="relative">
            <span className="inline-flex size-14 items-center justify-center rounded-[20px] bg-white/15 ring-1 ring-white/20">
              <ShieldCheck className="size-7" aria-hidden="true" />
            </span>

            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
              Your privacy matters
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              This Privacy Policy explains how Novera Bank collects,
              uses, protects and manages your personal information when
              you use our website, mobile application and banking
              services.
            </p>

            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-white/60">
              Last updated: {LAST_UPDATED}
            </p>
          </div>
        </section>

        <nav
          aria-label="Privacy Policy sections"
          className="mt-6 rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <h2 className="text-sm font-bold text-slate-950">
            On this page
          </h2>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {privacySections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="group flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-violet-50 hover:text-violet-700"
              >
                <span className="truncate">{section.title}</span>
                <ChevronRight
                  className="size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </nav>

        <div className="mt-6 space-y-4">
          {privacySections.map((section, index) => {
            const Icon = section.icon;

            return (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-6 rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">
                      Section {index + 1}
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-slate-950 sm:text-xl">
                      {section.title}
                    </h2>

                    <div className="mt-4 text-sm leading-7 text-slate-600 [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[11px] [&_li]:before:size-1.5 [&_li]:before:rounded-full [&_li]:before:bg-violet-500">
                      {section.content}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        <section className="mt-6 rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-start gap-4">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <Mail className="size-5" aria-hidden="true" />
            </span>

            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-950">
                Contact Us
              </h2>

              <p className="mt-2 text-sm leading-7 text-slate-600">
                Contact Novera Support if you have questions about this
                Privacy Policy or would like to submit a privacy-related
                request.
              </p>

              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>
        </section>

        <p className="mt-6 text-center text-xs leading-5 text-slate-400">
          © {new Date().getFullYear()} Novera Bank. All rights reserved.
        </p>
      </div>
    </main>
  );
}
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  Landmark,
  LockKeyhole,
  Mail,
  Scale,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  WalletCards,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Terms and Conditions | Novera Bank",
  description:
    "Read the terms and conditions governing the use of Novera Bank services.",
  robots: {
    index: true,
    follow: true,
  },
};

const LAST_UPDATED = "August 5, 2026";
const SUPPORT_EMAIL = "support@my-novera.com";

type TermsSectionProps = {
  id: string;
  number: string;
  title: string;
  icon: typeof FileText;
  children: React.ReactNode;
};

function TermsSection({
  id,
  number,
  title,
  icon: Icon,
  children,
}: TermsSectionProps) {
  return (
    <section
      id={id}
      className="scroll-mt-28 border-b border-slate-200 py-8 last:border-b-0"
    >
      <div className="flex items-start gap-4">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-600">
            Section {number}
          </p>

          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">
            {title}
          </h2>

          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600 sm:text-[15px]">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

function TermsList({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ul className="space-y-3">
      {children}
    </ul>
  );
}

function TermsListItem({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <CheckCircle2
        className="mt-1.5 size-4 shrink-0 text-violet-600"
        aria-hidden="true"
      />

      <span>{children}</span>
    </li>
  );
}

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl text-sm font-bold text-slate-700 transition hover:text-violet-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Novera Bank
          </Link>

          <Link
            href="/privacy"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            Privacy Policy
          </Link>
        </div>
      </div>

      <section className="relative overflow-hidden border-b border-violet-100 bg-gradient-to-br from-violet-50 via-white to-blue-50">
        <div className="pointer-events-none absolute -left-20 top-0 size-72 rounded-full bg-violet-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 size-72 rounded-full bg-blue-200/40 blur-3xl" />

        <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-violet-700 shadow-sm backdrop-blur">
              <Scale className="size-3.5" aria-hidden="true" />
              Legal information
            </span>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              Terms and Conditions
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              These Terms and Conditions explain the rules governing your
              access to and use of Novera Bank services, websites and digital
              banking features.
            </p>

            <div className="mt-7 flex flex-wrap gap-3 text-sm">
              <span className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 font-semibold text-slate-600 shadow-sm">
                <FileText className="size-4 text-violet-600" />
                Last updated: {LAST_UPDATED}
              </span>

              <span className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 font-semibold text-slate-600 shadow-sm">
                <Landmark className="size-4 text-violet-600" />
                Currency: EUR only
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8 lg:py-14">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <nav
            aria-label="Terms and Conditions sections"
            className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="px-3 pb-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
              Contents
            </p>

            <div className="space-y-1">
              {[
                ["introduction", "1. Introduction"],
                ["eligibility", "2. Eligibility"],
                ["account", "3. Your Account"],
                ["services", "4. Banking Services"],
                ["payments", "5. Payments"],
                ["loans", "6. Loans"],
                ["cards", "7. Cards"],
                ["security", "8. Security"],
                ["fees", "9. Fees"],
                ["restrictions", "10. Restrictions"],
                ["liability", "11. Liability"],
                ["termination", "12. Termination"],
                ["changes", "13. Changes"],
                ["contact", "14. Contact"],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={`#${href}`}
                  className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-violet-50 hover:text-violet-700"
                >
                  {label}
                </a>
              ))}
            </div>
          </nav>
        </aside>

        <article className="overflow-hidden rounded-[28px] border border-slate-200 bg-white px-5 shadow-sm sm:px-8 lg:px-10">
          <div className="border-b border-slate-200 py-7">
            <div className="flex items-start gap-3 rounded-[20px] border border-amber-200 bg-amber-50 p-4">
              <TriangleAlert
                className="mt-0.5 size-5 shrink-0 text-amber-700"
                aria-hidden="true"
              />

              <div>
                <h2 className="text-sm font-bold text-amber-950">
                  Important information
                </h2>

                <p className="mt-1 text-sm leading-6 text-amber-900/80">
                  By creating an account or using Novera Bank services, you
                  confirm that you have read, understood and accepted these
                  Terms and Conditions.
                </p>
              </div>
            </div>
          </div>

          <TermsSection
            id="introduction"
            number="1"
            title="Introduction"
            icon={Building2}
          >
            <p>
              These Terms and Conditions form a legal agreement between you
              and Novera Bank concerning your use of our digital banking
              platform, accounts, transfers, cards, loan services and related
              features.
            </p>

            <p>
              References to “Novera Bank”, “Novera”, “we”, “our” or “us” refer
              to the operator of the Novera Bank platform. References to “you”,
              “your” or “customer” refer to the person who creates or uses a
              Novera Bank account.
            </p>

            <p>
              Novera Bank services are intended for eligible customers located
              in supported countries in Europe, North America and Asia.
            </p>
          </TermsSection>

          <TermsSection
            id="eligibility"
            number="2"
            title="Eligibility"
            icon={UserRound}
          >
            <p>
              To register for and use Novera Bank services, you must meet all
              applicable eligibility requirements.
            </p>

            <TermsList>
              <TermsListItem>
                You must be at least 18 years old or meet the legal age
                requirement in your country of residence.
              </TermsListItem>

              <TermsListItem>
                You must provide accurate, current and complete personal
                information.
              </TermsListItem>

              <TermsListItem>
                You must reside in a country currently supported by Novera
                Bank.
              </TermsListItem>

              <TermsListItem>
                You must successfully complete identity and compliance checks
                when requested.
              </TermsListItem>

              <TermsListItem>
                You must use the account only for lawful personal or approved
                business purposes.
              </TermsListItem>
            </TermsList>
          </TermsSection>

          <TermsSection
            id="account"
            number="3"
            title="Your Novera Bank Account"
            icon={Landmark}
          >
            <p>
              You are responsible for ensuring that the information connected
              to your account remains accurate and up to date.
            </p>

            <p>
              Your account is personal to you. You must not sell, transfer,
              lend or allow another person to control your account without
              written authorization from Novera Bank.
            </p>

            <p>
              We may request additional documents or information to verify your
              identity, residence, source of funds, financial activity or
              eligibility for specific services.
            </p>

            <p>
              All customer balances and financial operations supported by the
              platform are denominated in euros, identified by the currency
              code EUR.
            </p>
          </TermsSection>

          <TermsSection
            id="services"
            number="4"
            title="Banking Services"
            icon={WalletCards}
          >
            <p>
              Subject to availability, verification and account status, Novera
              Bank may provide access to features including:
            </p>

            <TermsList>
              <TermsListItem>
                Account balance and transaction management.
              </TermsListItem>

              <TermsListItem>
                Adding money through supported deposit methods.
              </TermsListItem>

              <TermsListItem>
                Withdrawals to verified destinations.
              </TermsListItem>

              <TermsListItem>
                Internal and external money transfers.
              </TermsListItem>

              <TermsListItem>
                Virtual or physical payment cards.
              </TermsListItem>

              <TermsListItem>
                Loan applications and repayment management.
              </TermsListItem>
            </TermsList>

            <p>
              Some services may be unavailable in certain countries or may
              require additional verification, approval or contractual
              documentation.
            </p>
          </TermsSection>

          <TermsSection
            id="payments"
            number="5"
            title="Payments and Transfers"
            icon={CreditCard}
          >
            <p>
              You must review all payment and transfer information carefully
              before confirming an operation.
            </p>

            <p>
              Once a transfer has been submitted or completed, it may not be
              possible to cancel or reverse it. You are responsible for
              ensuring that recipient information, bank details and payment
              amounts are correct.
            </p>

            <p>
              Processing times may vary depending on the payment method,
              receiving institution, compliance checks, weekends, public
              holidays and third-party providers.
            </p>

            <p>
              We may delay, reject, reverse or investigate a transaction where
              required by law, security procedures, fraud controls, compliance
              obligations or operational requirements.
            </p>
          </TermsSection>

          <TermsSection
            id="loans"
            number="6"
            title="Loans and Credit Services"
            icon={Landmark}
          >
            <p>
              Submitting a loan application does not guarantee approval.
              Eligibility, approved amounts, interest rates, repayment periods
              and other conditions depend on the outcome of our assessment.
            </p>

            <p>
              Before accepting a loan, you must review and accept the specific
              loan agreement presented to you. The loan agreement will contain
              the final approved amount, interest rate, repayment schedule,
              applicable charges and consequences of missed payments.
            </p>

            <p>
              You must provide complete and truthful information during a loan
              application. Providing false or misleading information may
              result in rejection, suspension or termination of services.
            </p>
          </TermsSection>

          <TermsSection
            id="cards"
            number="7"
            title="Card Services"
            icon={CreditCard}
          >
            <p>
              Any virtual or physical Novera Bank card issued to you remains
              subject to card-specific limits, security requirements and usage
              conditions.
            </p>

            <TermsList>
              <TermsListItem>
                Keep your card, PIN and card security information confidential.
              </TermsListItem>

              <TermsListItem>
                Notify us immediately if a card is lost, stolen or used without
                authorization.
              </TermsListItem>

              <TermsListItem>
                Do not allow another person to use a card issued in your name.
              </TermsListItem>

              <TermsListItem>
                Use your card only for lawful purchases and approved
                transactions.
              </TermsListItem>
            </TermsList>

            <p>
              We may temporarily freeze or permanently cancel a card where
              necessary to protect your account, prevent fraud or comply with
              legal obligations.
            </p>
          </TermsSection>

          <TermsSection
            id="security"
            number="8"
            title="Account Security"
            icon={LockKeyhole}
          >
            <p>
              You are responsible for protecting your password, device,
              verification codes and account access details.
            </p>

            <p>
              You must contact Novera Support immediately if you suspect that
              your account, email address, phone number, password or device has
              been compromised.
            </p>

            <p>
              Novera Bank Support will never ask you to provide your complete
              password, card PIN, verification code or recovery information.
            </p>

            <p>
              We may temporarily restrict access to an account where we detect
              unusual activity, possible fraud, unauthorized access or a
              security risk.
            </p>
          </TermsSection>

          <TermsSection
            id="fees"
            number="9"
            title="Fees and Charges"
            icon={FileText}
          >
            <p>
              Certain services may be subject to fees. Any applicable fee will
              be displayed before you confirm the relevant operation or
              included in the corresponding service agreement.
            </p>

            <p>
              Third-party institutions, correspondent banks, payment networks
              or service providers may apply their own fees. These charges may
              be outside Novera Bank’s control.
            </p>

            <p>
              You are responsible for any taxes, duties or government charges
              applicable to your use of the services.
            </p>
          </TermsSection>

          <TermsSection
            id="restrictions"
            number="10"
            title="Prohibited Activities"
            icon={TriangleAlert}
          >
            <p>
              You must not use Novera Bank services for unlawful, fraudulent,
              abusive or prohibited activities.
            </p>

            <TermsList>
              <TermsListItem>
                Money laundering, terrorist financing or sanctions evasion.
              </TermsListItem>

              <TermsListItem>
                Fraud, identity theft or unauthorized transactions.
              </TermsListItem>

              <TermsListItem>
                Selling, renting or transferring access to your account.
              </TermsListItem>

              <TermsListItem>
                Attempting to interfere with the platform, security systems or
                other customer accounts.
              </TermsListItem>

              <TermsListItem>
                Using the services to conceal the origin or destination of
                funds.
              </TermsListItem>

              <TermsListItem>
                Providing false, incomplete or misleading information.
              </TermsListItem>
            </TermsList>
          </TermsSection>

          <TermsSection
            id="liability"
            number="11"
            title="Availability and Liability"
            icon={ShieldCheck}
          >
            <p>
              We aim to provide secure and reliable services, but we cannot
              guarantee that the platform will always be available without
              interruption, delay or technical error.
            </p>

            <p>
              We are not responsible for losses caused by incorrect recipient
              information, unauthorized disclosure of your security details,
              unsupported devices, third-party service failures or events
              outside our reasonable control.
            </p>

            <p>
              Nothing in these Terms excludes or limits liability where such
              exclusion or limitation is prohibited by applicable law.
            </p>
          </TermsSection>

          <TermsSection
            id="termination"
            number="12"
            title="Account Suspension and Termination"
            icon={LockKeyhole}
          >
            <p>
              We may restrict, suspend or close your account where reasonably
              necessary for security, compliance, fraud prevention, legal or
              operational reasons.
            </p>

            <p>
              You may request account closure, provided that all pending
              transactions, outstanding obligations, loans, disputes and
              required compliance reviews have been completed.
            </p>

            <p>
              Closing an account does not cancel obligations that arose before
              closure, including unpaid fees, loan repayments, investigations
              or legal responsibilities.
            </p>
          </TermsSection>

          <TermsSection
            id="changes"
            number="13"
            title="Changes to These Terms"
            icon={FileText}
          >
            <p>
              We may update these Terms and Conditions to reflect legal,
              regulatory, technical, security or service changes.
            </p>

            <p>
              Where required, we will provide notice before material changes
              take effect. Continued use of Novera Bank services after the
              effective date of updated Terms constitutes acceptance of those
              changes.
            </p>
          </TermsSection>

          <TermsSection
            id="contact"
            number="14"
            title="Contact and Support"
            icon={Mail}
          >
            <p>
              For questions about these Terms and Conditions or your Novera
              Bank account, contact our support team.
            </p>

            <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-bold text-slate-950">
                Novera Bank Support
              </p>

              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
              >
                <Mail className="size-4" aria-hidden="true" />
                {SUPPORT_EMAIL}
              </a>

              <div className="mt-4">
                <Link
                  href="/support"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700"
                >
                  Open Support Center
                </Link>
              </div>
            </div>
          </TermsSection>

          <div className="py-8">
            <div className="rounded-[22px] border border-violet-100 bg-gradient-to-br from-violet-50 to-blue-50 p-5">
              <div className="flex items-start gap-3">
                <Scale
                  className="mt-0.5 size-5 shrink-0 text-violet-700"
                  aria-hidden="true"
                />

                <div>
                  <h2 className="text-sm font-bold text-slate-950">
                    Acceptance of these Terms
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    By continuing to use Novera Bank, you acknowledge that you
                    have read, understood and agreed to these Terms and
                    Conditions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} Novera Bank. All rights reserved.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/privacy"
              className="font-semibold transition hover:text-violet-700"
            >
              Privacy Policy
            </Link>

            <Link
              href="/support"
              className="font-semibold transition hover:text-violet-700"
            >
              Support
            </Link>

            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-semibold transition hover:text-violet-700"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
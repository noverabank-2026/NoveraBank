import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  HelpCircle,
} from "lucide-react";

const faqItems = [
  {
    question: "How do I contact Novera Support?",
    answer:
      "You can create a secure support request from the Contact Support page.",
  },
  {
    question: "Will Novera Support ask for my password?",
    answer:
      "No. Novera Support will never ask for your password, PIN, verification code or recovery phrase.",
  },
  {
    question: "Where can I view my requests?",
    answer:
      "Open Support Requests to view the status and conversation history of your tickets.",
  },
] as const;

export default function SupportFaqPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <header className="flex items-center gap-3">
          <Link
            href="/support"
            aria-label="Back to Support"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft
              className="size-5"
              aria-hidden="true"
            />
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
              Novera Support
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              Frequently Asked Questions
            </h1>
          </div>
        </header>

        <section className="mt-6 rounded-[24px] border border-violet-100 bg-gradient-to-br from-violet-50 to-blue-50 p-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-sm">
              <HelpCircle
                className="size-5"
                aria-hidden="true"
              />
            </span>

            <div>
              <h2 className="font-bold text-slate-950">
                Quick answers
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Find answers to common support questions.
              </p>
            </div>
          </div>
        </section>

        <div className="mt-6 space-y-3">
          {faqItems.map((item) => (
            <details
              key={item.question}
              className="group rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-950">
                {item.question}
                <ChevronDown
                  className="size-4 shrink-0 text-slate-400 transition group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </main>
  );
}

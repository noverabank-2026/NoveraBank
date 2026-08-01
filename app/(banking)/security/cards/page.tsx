import { ShieldCheck } from "lucide-react";

export default function CardsSecurityPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16">
      <section className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-sm">
        <ShieldCheck className="size-12 text-violet-600" aria-hidden="true" />
        <h1 className="mt-5 text-3xl font-bold text-slate-950">Card Security</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Novera card controls include temporary locking, channel controls,
          transaction limits and continuous security monitoring.
        </p>
      </section>
    </main>
  );
}

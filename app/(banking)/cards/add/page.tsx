import Link from "next/link";

export default function AddCardPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16">
      <section className="mx-auto max-w-md rounded-3xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Add a Card</h1>
        <p className="mt-2 text-sm text-slate-500">Choose a physical card request or return to your cards.</p>
        <Link href="/cards/order-physical" className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-violet-600 text-sm font-bold text-white">
          Order Physical Card
        </Link>
      </section>
    </main>
  );
}

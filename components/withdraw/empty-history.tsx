import Link from "next/link";
import { History } from "lucide-react";

export default function EmptyHistory() {
  return (
    <div className="rounded-[24px] bg-white p-8 text-center shadow-sm">
      <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-violet-50 text-violet-600">
        <History className="size-8" />
      </span>

      <h2 className="mt-5 text-lg font-bold">
        No withdrawals yet
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        Your withdrawal requests will appear here.
      </p>

      <Link
        href="/withdraw"
        className="mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl bg-violet-600 px-6 font-bold text-white"
      >
        Make a withdrawal
      </Link>
    </div>
  );
}

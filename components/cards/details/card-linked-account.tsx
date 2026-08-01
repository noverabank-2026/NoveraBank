import {
  ChevronRight,
  Landmark,
} from "lucide-react";
import Link from "next/link";

type CardLinkedAccountProps = Readonly<{
  accountId: string;
  accountName: string;
  iban: string | null;
  currency: string;
  formattedAvailableBalance: string;
}>;

export default function CardLinkedAccount({
  accountId,
  accountName,
  iban,
  currency,
  formattedAvailableBalance,
}: CardLinkedAccountProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-slate-950">
        Linked account
      </h2>

      <Link
        href={`/accounts/${encodeURIComponent(
          accountId,
        )}`}
        className="mt-4 flex items-center gap-4 rounded-2xl bg-slate-50 p-4 transition hover:bg-slate-100"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <Landmark
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-slate-950">
            {accountName}
          </span>

          <span className="mt-1 block truncate text-xs text-slate-500">
            {iban ?? "IBAN unavailable"}
          </span>
        </span>

        <span className="text-right">
          <span className="block text-sm font-bold text-slate-950">
            {formattedAvailableBalance}
          </span>

          <span className="mt-1 block text-xs text-slate-500">
            {currency}
          </span>
        </span>

        <ChevronRight
          className="size-5 shrink-0 text-slate-400"
          aria-hidden="true"
        />
      </Link>
    </section>
  );
}

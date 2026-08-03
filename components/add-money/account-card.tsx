import {
  ChevronDown,
  Landmark,
} from "lucide-react";

type AccountCardProps = {
  displayName: string;
  iban: string | null;
  availableBalance: number;
  currency?: "EUR";
  onSelect?: () => void;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export default function AccountCard({
  displayName,
  iban,
  availableBalance,
  currency = "EUR",
  onSelect,
}: AccountCardProps) {
  return (
    <section className="rounded-[26px] bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 p-5 text-white shadow-xl shadow-violet-200">
      <p className="text-xs font-semibold text-white/75">
        To Account
      </p>

      <div className="mt-4 flex items-center gap-3">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <Landmark
            className="size-6"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-black">
            {displayName}
          </h2>
          <p className="mt-1 truncate text-xs text-white/75">
            {iban ?? "EUR account"}
          </p>
        </div>

        {onSelect ? (
          <button
            type="button"
            onClick={onSelect}
            aria-label="Select destination account"
            className="inline-flex size-10 items-center justify-center rounded-xl bg-white/10"
          >
            <ChevronDown
              className="size-5"
              aria-hidden="true"
            />
          </button>
        ) : null}
      </div>

      <div className="mt-5">
        <p className="text-xs text-white/70">
          Available Balance
        </p>
        <p className="mt-1 text-lg font-black">
          {formatMoney(
            availableBalance,
            currency,
          )}
        </p>
      </div>
    </section>
  );
}

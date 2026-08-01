import {
  Eye,
  EyeOff,
  WalletCards,
} from "lucide-react";

type CardDetailsBalanceProps = Readonly<{
  label?: string;
  formattedBalance: string;
  formattedAvailable?: string;
  hidden?: boolean;
  onToggleVisibility?: () => void;
}>;

export default function CardDetailsBalance({
  label = "Available balance",
  formattedBalance,
  formattedAvailable,
  hidden = false,
  onToggleVisibility,
}: CardDetailsBalanceProps) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/10 p-5 text-white shadow-xl backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-white/70">
            <WalletCards
              className="size-4"
              aria-hidden="true"
            />
            {label}
          </div>

          <p className="mt-3 text-3xl font-bold tracking-tight">
            {hidden
              ? "••••••"
              : formattedBalance}
          </p>

          {formattedAvailable ? (
            <p className="mt-2 text-sm text-white/65">
              Available:{" "}
              {hidden
                ? "••••••"
                : formattedAvailable}
            </p>
          ) : null}
        </div>

        {onToggleVisibility ? (
          <button
            type="button"
            onClick={onToggleVisibility}
            aria-label={
              hidden
                ? "Show balance"
                : "Hide balance"
            }
            className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/15"
          >
            {hidden ? (
              <Eye
                className="size-5"
                aria-hidden="true"
              />
            ) : (
              <EyeOff
                className="size-5"
                aria-hidden="true"
              />
            )}
          </button>
        ) : null}
      </div>
    </section>
  );
}

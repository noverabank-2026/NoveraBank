import BankCardChip from "@/components/cards/bank-card-chip";
import BankCardContactless from "@/components/cards/bank-card-contactless";
import BankCardNetwork from "@/components/cards/bank-card-network";
import BankCardNumber from "@/components/cards/bank-card-number";

export type BankCardTheme =
  | "violet"
  | "black"
  | "blue"
  | "emerald";

type BankCardProps = Readonly<{
  cardName: string;
  network: string;
  tier?: string | null;
  maskedNumber: string;
  expiry: string;
  cardholderName: string;
  theme?: BankCardTheme;
  contactlessEnabled?: boolean;
  className?: string;
}>;

const THEME_CLASSES: Record<
  BankCardTheme,
  string
> = {
  violet:
    "bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_32%),linear-gradient(135deg,#4f46e5_0%,#7c3aed_44%,#145bff_100%)]",
  black:
    "bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_30%),linear-gradient(135deg,#020617_0%,#0f172a_55%,#111827_100%)]",
  blue:
    "bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_30%),linear-gradient(135deg,#0f3fd8_0%,#2563eb_48%,#1d4ed8_100%)]",
  emerald:
    "bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_30%),linear-gradient(135deg,#047857_0%,#059669_52%,#10b981_100%)]",
};

export default function BankCard({
  cardName,
  network,
  tier,
  maskedNumber,
  expiry,
  cardholderName,
  theme = "violet",
  contactlessEnabled = true,
  className = "",
}: BankCardProps) {
  return (
    <article
      className={`relative aspect-[1.586/1] w-full overflow-hidden rounded-[26px] p-5 text-white shadow-2xl ${THEME_CLASSES[theme]} ${className}`}
    >
      <div className="absolute -right-16 -top-20 size-52 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-24 -left-16 size-52 rounded-full bg-black/15 blur-2xl" />

      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-black tracking-[0.18em] text-white">
              NOVERA
            </p>
            <p className="mt-1 text-[10px] font-medium text-white/70">
              {cardName}
            </p>
          </div>

          <BankCardNetwork
            network={network}
            tier={tier}
          />
        </div>

        <div>
          <div className="flex items-center gap-3">
            <BankCardChip />

            {contactlessEnabled ? (
              <BankCardContactless className="text-white/90" />
            ) : null}
          </div>

          <BankCardNumber
            maskedNumber={maskedNumber}
            className="mt-4"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-wider text-white/55">
              Valid thru
            </p>
            <p className="mt-1 text-sm font-semibold">
              {expiry}
            </p>
          </div>

          <div>
            <p className="text-[9px] font-semibold uppercase tracking-wider text-white/55">
              Card holder
            </p>
            <p className="mt-1 truncate text-sm font-semibold">
              {cardholderName}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

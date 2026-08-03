import {
  Banknote,
  Clock3,
  Info,
  WalletCards,
} from "lucide-react";

type DepositMethod =
  | "BANK_TRANSFER"
  | "CRYPTO_USDT_TRC20";

type ProcessingMessageProps = Readonly<{
  method: DepositMethod;
  message?: string | null;
}>;

type ProcessingContent = {
  title: string;
  description: string;
  icon:
    | typeof Banknote
    | typeof WalletCards;
  toneClasses: string;
  iconClasses: string;
};

const BANK_TRANSFER_MESSAGE =
  "Instant SEPA transfers are usually credited within 10–20 minutes. Standard bank transfers may take up to 24 hours before the funds become available in your Novera account.";

const CRYPTO_USDT_MESSAGE =
  "Once you submit your payment confirmation, deposits sent via the TRC20 network are normally credited within 5–10 minutes after blockchain confirmation.";

function getProcessingContent(
  method: DepositMethod,
  message?: string | null,
): ProcessingContent {
  const normalizedMessage =
    message?.trim();

  if (
    method ===
    "CRYPTO_USDT_TRC20"
  ) {
    return {
      title:
        "Blockchain Confirmation Time",

      description:
        normalizedMessage ||
        CRYPTO_USDT_MESSAGE,

      icon:
        WalletCards,

      toneClasses:
        "border-emerald-200 bg-emerald-50 text-emerald-950",

      iconClasses:
        "bg-emerald-100 text-emerald-700",
    };
  }

  return {
    title:
      "Bank Transfer Processing Time",

    description:
      normalizedMessage ||
      BANK_TRANSFER_MESSAGE,

    icon:
      Banknote,

    toneClasses:
      "border-blue-200 bg-blue-50 text-blue-950",

    iconClasses:
      "bg-blue-100 text-blue-700",
  };
}

export default function ProcessingMessage({
  method,
  message,
}: ProcessingMessageProps) {
  const content =
    getProcessingContent(
      method,
      message,
    );

  const MethodIcon =
    content.icon;

  return (
    <aside
      aria-labelledby="processing-message-title"
      className={[
        "rounded-[22px] border p-4",
        content.toneClasses,
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <div
          className={[
            "flex size-10 shrink-0 items-center justify-center rounded-full",
            content.iconClasses,
          ].join(" ")}
        >
          <MethodIcon
            className="size-5"
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3
              id="processing-message-title"
              className="text-sm font-black"
            >
              {content.title}
            </h3>

            <Clock3
              className="size-4 shrink-0 opacity-70"
              aria-hidden="true"
            />
          </div>

          <p className="mt-2 text-xs font-medium leading-5">
            {
              content.description
            }
          </p>

          <div className="mt-3 flex items-start gap-2 rounded-xl bg-white/60 px-3 py-2">
            <Info
              className="mt-0.5 size-4 shrink-0 opacity-70"
              aria-hidden="true"
            />

            <p className="text-[11px] leading-4 opacity-80">
              Funds are credited only
              after the payment has
              been verified. Uploading
              proof does not update
              your account balance
              automatically.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
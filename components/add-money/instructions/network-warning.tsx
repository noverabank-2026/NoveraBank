"use client";

import { ShieldAlert } from "lucide-react";

type DepositMethod =
  | "BANK_TRANSFER"
  | "CRYPTO_USDT_TRC20";

type NetworkWarningProps = Readonly<{
  method: DepositMethod;
}>;

function getWarning(
  method: DepositMethod,
): {
  title: string;
  messages: string[];
} {
  if (
    method ===
    "CRYPTO_USDT_TRC20"
  ) {
    return {
      title: "Important Network Information",

      messages: [
        "Only send USDT using the TRC20 network.",
        "Deposits sent through another blockchain network may be permanently lost.",
        "Transfer the exact USDT amount displayed on this page.",
        "Always verify the destination wallet address before sending your funds.",
        "Your deposit will only be reviewed after a valid payment proof has been submitted.",
      ],
    };
  }

  return {
    title: "Important Transfer Information",

    messages: [
      "Transfer only the exact EUR amount displayed on this page.",
      "Use the official bank account details provided by Novera Bank.",
      "Instant SEPA transfers are usually credited within 10–20 minutes.",
      "Standard bank transfers may take up to 24 hours before funds become available.",
      "Upload a clear payment confirmation after completing the transfer so our team can verify your deposit.",
    ],
  };
}

export default function NetworkWarning({
  method,
}: NetworkWarningProps) {
  const warning =
    getWarning(method);

  return (
    <aside className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100">
          <ShieldAlert
            className="size-5 text-amber-700"
            aria-hidden="true"
          />
        </div>

        <div className="flex-1">
          <h3 className="text-sm font-black text-amber-900">
            {warning.title}
          </h3>

          <ul className="mt-2 space-y-2">
            {warning.messages.map(
              (message) => (
                <li
                  key={message}
                  className="flex items-start gap-2 text-xs leading-5 text-amber-900"
                >
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-700" />

                  <span>{message}</span>
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    </aside>
  );
}
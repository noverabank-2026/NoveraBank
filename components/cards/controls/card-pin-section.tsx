"use client";

import {
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
} from "lucide-react";
import {
  useState,
} from "react";

type CardPinSectionProps = Readonly<{
  pinSet: boolean;
  pinHint?: string | null;
  onOpenPinFlow?: () => void;
}>;

export default function CardPinSection({
  pinSet,
  pinHint = null,
  onOpenPinFlow,
}: CardPinSectionProps) {
  const [visible, setVisible] =
    useState(false);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <KeyRound
            className="size-6"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-slate-950">
            Card PIN
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            {pinSet
              ? "Your card PIN is configured."
              : "Set a PIN before using this card at supported terminals and ATMs."}
          </p>
        </div>
      </div>

      {pinSet && pinHint ? (
        <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              PIN
            </p>

            <p className="mt-1 text-xl font-bold tracking-[0.35em] text-slate-950">
              {visible
                ? pinHint
                : "••••"}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setVisible((current) => !current)
            }
            aria-label={
              visible
                ? "Hide PIN"
                : "Show PIN"
            }
            className="flex size-11 items-center justify-center rounded-full text-slate-500 transition hover:bg-white"
          >
            {visible ? (
              <EyeOff
                className="size-5"
                aria-hidden="true"
              />
            ) : (
              <Eye
                className="size-5"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      ) : null}

      <div className="mt-5 flex gap-3 rounded-2xl bg-amber-50 p-4 text-amber-800">
        <ShieldAlert
          className="mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />

        <p className="text-xs leading-5">
          Never share your PIN by email, message or phone. Novera Bank will never ask you to disclose it.
        </p>
      </div>

      {onOpenPinFlow ? (
        <button
          type="button"
          onClick={onOpenPinFlow}
          className="mt-5 min-h-12 w-full rounded-2xl border border-violet-200 bg-violet-50 px-4 text-sm font-bold text-violet-700 transition hover:bg-violet-100"
        >
          {pinSet
            ? "Change PIN"
            : "Set PIN"}
        </button>
      ) : null}
    </section>
  );
}

"use client";

import {
  AlertTriangle,
  Ban,
  RefreshCw,
} from "lucide-react";

type CardDangerZoneProps = Readonly<{
  disabled?: boolean;
  onReplace?: () => void;
  onCancel?: () => void;
}>;

export default function CardDangerZone({
  disabled = false,
  onReplace,
  onCancel,
}: CardDangerZoneProps) {
  return (
    <section className="rounded-3xl border border-rose-200 bg-rose-50/60 p-5">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-rose-600 shadow-sm">
          <AlertTriangle
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div>
          <h2 className="text-lg font-bold text-rose-950">
            Card security actions
          </h2>

          <p className="mt-1 text-sm leading-6 text-rose-800/75">
            Use these actions only when the card is lost, stolen or permanently compromised.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={disabled || !onReplace}
          onClick={onReplace}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white px-4 text-sm font-bold text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className="size-4"
            aria-hidden="true"
          />
          Replace card
        </button>

        <button
          type="button"
          disabled={disabled || !onCancel}
          onClick={onCancel}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Ban
            className="size-4"
            aria-hidden="true"
          />
          Cancel card
        </button>
      </div>
    </section>
  );
}

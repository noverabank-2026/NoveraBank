"use client";

import {
  LockKeyhole,
  ShieldCheck,
  UnlockKeyhole,
} from "lucide-react";
import {
  useState,
} from "react";

import CardLockConfirmation from "@/components/cards/controls/card-lock-confirmation";
import {
  useCardLock,
} from "@/hooks/cards/use-card-lock";

type CardLockControlProps = Readonly<{
  cardId: string;
  cardLast4: string;
  initialStatus: string;
}>;

export default function CardLockControl({
  cardId,
  cardLast4,
  initialStatus,
}: CardLockControlProps) {
  const [confirmationOpen, setConfirmationOpen] =
    useState(false);

  const {
    isLocked,
    isUpdating,
    error,
    lockCard,
    unlockCard,
    clearError,
  } = useCardLock({
    cardId,
    initialStatus,
  });

  async function handleLock(
    reason?: string,
  ) {
    const success = await lockCard(reason);

    if (success) {
      setConfirmationOpen(false);
    }
  }

  async function handleUnlock() {
    await unlockCard();
  }

  return (
    <>
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-4">
          <span
            className={[
              "flex size-12 shrink-0 items-center justify-center rounded-2xl",
              isLocked
                ? "bg-rose-50 text-rose-600"
                : "bg-emerald-50 text-emerald-600",
            ].join(" ")}
          >
            {isLocked ? (
              <LockKeyhole
                className="size-6"
                aria-hidden="true"
              />
            ) : (
              <ShieldCheck
                className="size-6"
                aria-hidden="true"
              />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-slate-950">
              {isLocked
                ? "Card is locked"
                : "Card is active"}
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              {isLocked
                ? "Payments and withdrawals may be declined until you unlock it."
                : "Temporarily lock this card if it is missing or you notice suspicious activity."}
            </p>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {error}
          </div>
        ) : null}

        {isLocked ? (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => {
              clearError();
              void handleUnlock();
            }}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            <UnlockKeyhole
              className="size-4"
              aria-hidden="true"
            />
            Unlock card
          </button>
        ) : (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => {
              clearError();
              setConfirmationOpen(true);
            }}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            <LockKeyhole
              className="size-4"
              aria-hidden="true"
            />
            Lock card
          </button>
        )}
      </section>

      <CardLockConfirmation
        open={confirmationOpen}
        cardLast4={cardLast4}
        loading={isUpdating}
        error={error}
        onCancel={() =>
          setConfirmationOpen(false)
        }
        onConfirm={handleLock}
      />
    </>
  );
}

"use client";

import {
  Loader2,
  RotateCcw,
  Save,
} from "lucide-react";

import CardLimitField from "@/components/cards/controls/card-limit-field";
import {
  useCardLimits,
  type CardLimitsValues,
} from "@/hooks/cards/use-card-limits";

type CardLimitsFormProps = Readonly<{
  cardId: string;
  initialLimits: CardLimitsValues;
  onSaved?: (
    limits: CardLimitsValues,
  ) => void;
}>;

export default function CardLimitsForm({
  cardId,
  initialLimits,
  onSaved,
}: CardLimitsFormProps) {
  const {
    limits,
    isDirty,
    validationError,
    isSaving,
    error,
    updateLimit,
    save,
    reset,
  } = useCardLimits({
    cardId,
    initialLimits,
  });

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const saved = await save();

    if (saved) {
      onSaved?.(limits);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Card Limits
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Set safe spending and withdrawal limits for this card.
          </p>
        </div>

        <div className="mt-6 space-y-5">
          <CardLimitField
            id="daily-purchase-limit"
            label="Daily purchase limit"
            description="Maximum total value of card purchases per day."
            value={
              limits.dailyPurchaseLimit
            }
            currency={limits.currency}
            disabled={isSaving}
            onChange={(value) =>
              updateLimit(
                "dailyPurchaseLimit",
                value,
              )
            }
          />

          <CardLimitField
            id="monthly-purchase-limit"
            label="Monthly purchase limit"
            description="Maximum total value of card purchases per month."
            value={
              limits.monthlyPurchaseLimit
            }
            currency={limits.currency}
            disabled={isSaving}
            onChange={(value) =>
              updateLimit(
                "monthlyPurchaseLimit",
                value,
              )
            }
          />

          <CardLimitField
            id="single-transaction-limit"
            label="Single transaction limit"
            description="Maximum value allowed for one card transaction."
            value={
              limits.singleTransactionLimit
            }
            currency={limits.currency}
            disabled={isSaving}
            onChange={(value) =>
              updateLimit(
                "singleTransactionLimit",
                value,
              )
            }
          />

          <CardLimitField
            id="daily-atm-limit"
            label="Daily ATM limit"
            description="Maximum amount that can be withdrawn per day."
            value={limits.dailyAtmLimit}
            currency={limits.currency}
            disabled={isSaving}
            onChange={(value) =>
              updateLimit(
                "dailyAtmLimit",
                value,
              )
            }
          />

          <CardLimitField
            id="monthly-atm-limit"
            label="Monthly ATM limit"
            description="Maximum amount that can be withdrawn per month."
            value={limits.monthlyAtmLimit}
            currency={limits.currency}
            disabled={isSaving}
            onChange={(value) =>
              updateLimit(
                "monthlyAtmLimit",
                value,
              )
            }
          />
        </div>
      </section>

      {validationError ? (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700"
        >
          {validationError}
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={!isDirty || isSaving}
          onClick={reset}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw
            className="size-4"
            aria-hidden="true"
          />
          Reset
        </button>

        <button
          type="submit"
          disabled={
            !isDirty ||
            isSaving ||
            Boolean(validationError)
          }
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2
              className="size-4 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Save
              className="size-4"
              aria-hidden="true"
            />
          )}
          Save limits
        </button>
      </div>
    </form>
  );
}

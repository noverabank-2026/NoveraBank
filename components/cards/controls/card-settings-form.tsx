"use client";

import {
  Loader2,
  RotateCcw,
  Save,
} from "lucide-react";

import CardPaymentControls from "@/components/cards/controls/card-payment-controls";
import {
  useCardSettings,
  type CardSettingsValues,
} from "@/hooks/cards/use-card-settings";

type CardSettingsFormProps = Readonly<{
  cardId: string;
  initialSettings: CardSettingsValues;
  onSaved?: (
    settings: CardSettingsValues,
  ) => void;
}>;

export default function CardSettingsForm({
  cardId,
  initialSettings,
  onSaved,
}: CardSettingsFormProps) {
  const {
    settings,
    isDirty,
    isSaving,
    error,
    updateSetting,
    save,
    reset,
  } = useCardSettings({
    cardId,
    initialSettings,
  });

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const saved = await save();

    if (saved) {
      onSaved?.(settings);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <CardPaymentControls
        settings={settings}
        disabled={isSaving}
        onChange={updateSetting}
      />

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
          disabled={!isDirty || isSaving}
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
          Save changes
        </button>
      </div>
    </form>
  );
}

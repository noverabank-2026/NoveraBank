"use client";

import {
  useCallback,
  useState,
} from "react";

export type CardSettingsValues = {
  onlinePaymentsEnabled: boolean;
  physicalPaymentsEnabled: boolean;
  contactlessEnabled: boolean;
  atmWithdrawalsEnabled: boolean;
  internationalPaymentsEnabled: boolean;
  magneticStripeEnabled: boolean;
};

type CardSettingsResponse = {
  success?: boolean;
  settings?: CardSettingsValues;
  message?: string;
};

type UseCardSettingsOptions = Readonly<{
  cardId: string;
  initialSettings: CardSettingsValues;
}>;

export function useCardSettings({
  cardId,
  initialSettings,
}: UseCardSettingsOptions) {
  const [settings, setSettings] =
    useState(initialSettings);
  const [savedSettings, setSavedSettings] =
    useState(initialSettings);
  const [isSaving, setIsSaving] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const updateSetting = useCallback(
    <TKey extends keyof CardSettingsValues>(
      key: TKey,
      value: CardSettingsValues[TKey],
    ) => {
      setSettings((current) => ({
        ...current,
        [key]: value,
      }));
    },
    [],
  );

  const reset = useCallback(() => {
    setSettings(savedSettings);
    setError(null);
  }, [savedSettings]);

  const save = useCallback(async () => {
    if (!cardId || isSaving) {
      return false;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/banking/cards/${encodeURIComponent(
          cardId,
        )}/settings`,
        {
          method: "PATCH",
          cache: "no-store",
          credentials: "same-origin",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(settings),
        },
      );

      const payload =
        (await response.json()) as CardSettingsResponse;

      if (
        !response.ok ||
        !payload.settings
      ) {
        throw new Error(
          payload.message ||
            "Card settings could not be saved.",
        );
      }

      setSettings(payload.settings);
      setSavedSettings(payload.settings);

      return true;
    } catch (settingsError) {
      setError(
        settingsError instanceof Error
          ? settingsError.message
          : "Card settings could not be saved.",
      );

      return false;
    } finally {
      setIsSaving(false);
    }
  }, [
    cardId,
    isSaving,
    settings,
  ]);

  return {
    settings,
    isDirty:
      JSON.stringify(settings) !==
      JSON.stringify(savedSettings),
    isSaving,
    error,
    updateSetting,
    save,
    reset,
    clearError: () => setError(null),
  };
}

export default useCardSettings;

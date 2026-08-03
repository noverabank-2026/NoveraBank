"use client";

import type {
  FormEvent,
} from "react";

import EnableMethodSwitch from "@/components/admin/payment-settings/enable-method-switch";
import SettingsSaveButton from "@/components/admin/payment-settings/settings-save-button";

export type CryptoPaymentSettingsFormValue = {
  enabled: boolean;
  network: "TRC20";
  walletAddress: string;
  confirmationTime: string;
};

type CryptoFieldName =
  keyof CryptoPaymentSettingsFormValue;

type CryptoSettingsFormProps = Readonly<{
  value: CryptoPaymentSettingsFormValue;

  onChange: (
    value: CryptoPaymentSettingsFormValue,
  ) => void;

  onSubmit: () =>
    | void
    | Promise<void>;

  loading?: boolean;
  disabled?: boolean;

  errors?: Partial<
    Record<
      CryptoFieldName,
      string
    >
  >;
}>;

type TextFieldProps = Readonly<{
  label: string;
  value: string;
  onChange?: (value: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  autoComplete?: string;
}>;

function createFieldId(
  label: string,
): string {
  return label
    .trim()
    .toLowerCase()
    .replaceAll(
      /[^a-z0-9]+/g,
      "-",
    )
    .replaceAll(
      /^-+|-+$/g,
      "",
    );
}

function TextField({
  label,
  value,
  onChange,
  error,
  placeholder,
  required = false,
  disabled = false,
  readOnly = false,
  autoComplete = "off",
}: TextFieldProps) {
  const fieldId =
    createFieldId(label);

  const errorId =
    `${fieldId}-error`;

  const hasError =
    Boolean(error);

  return (
    <label
      htmlFor={fieldId}
      className="block"
    >
      <span className="text-sm font-black text-slate-800">
        {label}

        {required ? (
          <span
            aria-hidden="true"
            className="ml-1 text-red-500"
          >
            *
          </span>
        ) : null}
      </span>

      <input
        id={fieldId}
        type="text"
        value={value}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={hasError}
        aria-describedby={
          hasError
            ? errorId
            : undefined
        }
        onChange={(event) => {
          onChange?.(
            event.target.value,
          );
        }}
        className={[
          "mt-2 min-h-12 w-full rounded-2xl border px-4",
          "text-sm font-semibold outline-none transition",
          "placeholder:text-slate-400",
          "focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20",
          "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500",
          readOnly
            ? "bg-slate-50 text-slate-600"
            : "bg-white text-slate-950",
          hasError
            ? "border-red-300"
            : "border-slate-200",
        ].join(" ")}
      />

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-2 text-xs font-semibold text-red-600"
        >
          {error}
        </p>
      ) : null}
    </label>
  );
}

export default function CryptoSettingsForm({
  value,
  onChange,
  onSubmit,
  loading = false,
  disabled = false,
  errors = {},
}: CryptoSettingsFormProps) {
  const isLoading =
    Boolean(loading);

  const isDisabled =
    Boolean(disabled) ||
    isLoading;

  function update<
    Key extends CryptoFieldName,
  >(
    key: Key,
    nextValue:
      CryptoPaymentSettingsFormValue[Key],
  ): void {
    if (isDisabled) {
      return;
    }

    onChange({
      ...value,
      [key]: nextValue,
    });
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): void {
    event.preventDefault();

    if (isDisabled) {
      return;
    }

    void onSubmit();
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <EnableMethodSwitch
        enabled={value.enabled}
        disabled={isDisabled}
        label="Enable USDT TRC20"
        onChange={(enabled) => {
          update(
            "enabled",
            enabled,
          );
        }}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <TextField
          label="Network"
          value={value.network}
          disabled={isDisabled}
          readOnly
        />

        <TextField
          label="Wallet Address"
          value={
            value.walletAddress
          }
          disabled={isDisabled}
          error={
            errors.walletAddress
          }
          required
          autoComplete="off"
          placeholder="Enter the official USDT TRC20 wallet address"
          onChange={(nextValue) => {
            update(
              "walletAddress",
              nextValue.trim(),
            );
          }}
        />
      </div>

      <TextField
        label="Confirmation Time"
        value={
          value.confirmationTime
        }
        disabled={isDisabled}
        error={
          errors.confirmationTime
        }
        required
        placeholder="Example: 5–10 minutes after blockchain confirmation"
        onChange={(nextValue) => {
          update(
            "confirmationTime",
            nextValue,
          );
        }}
      />

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <SettingsSaveButton
          type="submit"
          loading={isLoading}
          disabled={isDisabled}
          label="Save Crypto Settings"
        />
      </div>
    </form>
  );
}
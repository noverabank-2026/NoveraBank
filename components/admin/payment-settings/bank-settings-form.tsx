"use client";

import type {
  FormEvent,
} from "react";

import EnableMethodSwitch from "@/components/admin/payment-settings/enable-method-switch";
import SettingsSaveButton from "@/components/admin/payment-settings/settings-save-button";

export type BankPaymentSettingsFormValue = {
  enabled: boolean;
  bankName: string;
  accountHolderName: string;
  iban: string;
  bic: string;
  processingTime: string;
};

type BankFieldName =
  keyof BankPaymentSettingsFormValue;

type BankSettingsFormProps = Readonly<{
  value: BankPaymentSettingsFormValue;

  onChange: (
    value: BankPaymentSettingsFormValue,
  ) => void;

  onSubmit: () =>
    | void
    | Promise<void>;

  loading?: boolean;
  disabled?: boolean;

  errors?: Partial<
    Record<
      BankFieldName,
      string
    >
  >;
}>;

type TextFieldProps = Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  inputMode?:
    | "text"
    | "decimal"
    | "numeric";
}>;

function TextField({
  label,
  value,
  onChange,
  error,
  placeholder,
  required = false,
  disabled = false,
  autoComplete = "off",
  inputMode = "text",
}: TextFieldProps) {
  const hasError =
    Boolean(error);

  return (
    <label className="block">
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
        type="text"
        value={value}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        aria-invalid={hasError}
        aria-describedby={
          hasError
            ? `${label
                .toLowerCase()
                .replaceAll(
                  " ",
                  "-",
                )}-error`
            : undefined
        }
        onChange={(event) => {
          onChange(
            event.target.value,
          );
        }}
        className={[
          "mt-2 min-h-12 w-full rounded-2xl border bg-white px-4",
          "text-sm font-semibold text-slate-950 outline-none transition",
          "placeholder:text-slate-400",
          "focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20",
          "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500",
          hasError
            ? "border-red-300"
            : "border-slate-200",
        ].join(" ")}
      />

      {error ? (
        <p
          id={`${label
            .toLowerCase()
            .replaceAll(
              " ",
              "-",
            )}-error`}
          role="alert"
          className="mt-2 text-xs font-semibold text-red-600"
        >
          {error}
        </p>
      ) : null}
    </label>
  );
}

export default function BankSettingsForm({
  value,
  onChange,
  onSubmit,
  loading = false,
  disabled = false,
  errors = {},
}: BankSettingsFormProps) {
  const isLoading =
    Boolean(loading);

  const isDisabled =
    Boolean(disabled) ||
    isLoading;

  function update<
    Key extends BankFieldName,
  >(
    key: Key,
    nextValue:
      BankPaymentSettingsFormValue[Key],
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
        label="Enable Bank Transfer"
        onChange={(enabled) => {
          update(
            "enabled",
            enabled,
          );
        }}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <TextField
          label="Bank Name"
          value={value.bankName}
          disabled={isDisabled}
          error={errors.bankName}
          required
          autoComplete="organization"
          placeholder="Example: BBVA"
          onChange={(nextValue) => {
            update(
              "bankName",
              nextValue,
            );
          }}
        />

        <TextField
          label="Account Holder Name"
          value={
            value.accountHolderName
          }
          disabled={isDisabled}
          error={
            errors.accountHolderName
          }
          required
          autoComplete="organization"
          placeholder="Example: Novera LLC"
          onChange={(nextValue) => {
            update(
              "accountHolderName",
              nextValue,
            );
          }}
        />

        <TextField
          label="IBAN"
          value={value.iban}
          disabled={isDisabled}
          error={errors.iban}
          required
          autoComplete="off"
          placeholder="Enter the official EUR account IBAN"
          onChange={(nextValue) => {
            update(
              "iban",
              nextValue
                .toUpperCase()
                .replace(
                  /\s+/g,
                  "",
                ),
            );
          }}
        />

        <TextField
          label="BIC / SWIFT"
          value={value.bic}
          disabled={isDisabled}
          error={errors.bic}
          required
          autoComplete="off"
          placeholder="Enter the bank BIC or SWIFT code"
          onChange={(nextValue) => {
            update(
              "bic",
              nextValue
                .toUpperCase()
                .replace(
                  /\s+/g,
                  "",
                ),
            );
          }}
        />
      </div>

      <TextField
        label="Processing Time"
        value={
          value.processingTime
        }
        disabled={isDisabled}
        error={
          errors.processingTime
        }
        required
        placeholder="Example: 10–20 minutes for instant transfers, up to 24 hours for standard transfers"
        onChange={(nextValue) => {
          update(
            "processingTime",
            nextValue,
          );
        }}
      />

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <SettingsSaveButton
          type="submit"
          loading={isLoading}
          disabled={isDisabled}
          label="Save Bank Settings"
        />
      </div>
    </form>
  );
}
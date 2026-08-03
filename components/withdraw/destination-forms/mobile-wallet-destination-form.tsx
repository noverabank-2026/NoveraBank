"use client";

import { useState } from "react";

import AccountHolderField from "@/components/withdraw/destination-forms/account-holder-field";
import CountryField from "@/components/withdraw/destination-forms/country-field";
import CurrencyField from "@/components/withdraw/destination-forms/currency-field";
import DestinationFormShell from "@/components/withdraw/destination-forms/destination-form-shell";
import DestinationNicknameField from "@/components/withdraw/destination-forms/destination-nickname-field";
import DestinationSubmitButton from "@/components/withdraw/destination-forms/destination-submit-button";
import MobileWalletProviderField from "@/components/withdraw/destination-forms/mobile-wallet-provider-field";
import SetDefaultCheckbox from "@/components/withdraw/destination-forms/set-default-checkbox";
import {
  useAddMobileWalletDestination,
} from "@/hooks/withdraw/use-add-mobile-wallet-destination";
import type {
  MobileWalletProvider,
  WithdrawalDestinationView,
} from "@/lib/withdraw/destinations/types";

type MobileWalletDestinationFormProps = {
  defaultCountryCode?: string;
  defaultCurrency?: string;
  onSuccess: (
    destination: WithdrawalDestinationView,
  ) => void;
  onBack?: () => void;
};

export default function MobileWalletDestinationForm({
  defaultCountryCode = "DE",
  defaultCurrency = "EUR",
  onSuccess,
  onBack,
}: MobileWalletDestinationFormProps) {
  const [
    accountHolderName,
    setAccountHolderName,
  ] = useState("");

  const [
    countryCode,
    setCountryCode,
  ] = useState(
    defaultCountryCode,
  );

  const [
    currency,
    setCurrency,
  ] = useState(
    defaultCurrency,
  );

  const [
    walletProvider,
    setWalletProvider,
  ] =
    useState<MobileWalletProvider>(
      "PAYPAL",
    );

  const [
    walletIdentifier,
    setWalletIdentifier,
  ] = useState("");

  const [
    nickname,
    setNickname,
  ] = useState("");

  const [
    isDefault,
    setIsDefault,
  ] = useState(true);

  const {
    addMobileWalletDestination,
    loading,
    error,
    fieldErrors,
  } =
    useAddMobileWalletDestination();

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    const destination =
      await addMobileWalletDestination({
        accountHolderName:
          accountHolderName.trim(),

        countryCode:
          countryCode
            .trim()
            .toUpperCase(),

        currency:
          currency
            .trim()
            .toUpperCase(),

        walletProvider,

        walletIdentifier:
          walletIdentifier.trim(),

        nickname:
          nickname.trim() || null,

        isDefault,
      });

    if (destination) {
      onSuccess(destination);
    }
  }

  const formIsInvalid =
    !accountHolderName.trim() ||
    !countryCode.trim() ||
    !currency.trim() ||
    !walletIdentifier.trim();

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
    >
      <DestinationFormShell
        title="Add mobile wallet"
        description="Add a supported mobile wallet to receive withdrawals."
        onBack={onBack}
        footer={
          <DestinationSubmitButton
            label="Save mobile wallet"
            loading={loading}
            disabled={
              loading ||
              formIsInvalid
            }
          />
        }
      >
        <AccountHolderField
          value={
            accountHolderName
          }
          onChange={
            setAccountHolderName
          }
          error={
            fieldErrors
              .accountHolderName?.[0]
          }
          disabled={loading}
        />

        <div className="grid grid-cols-2 gap-3">
          <CountryField
            value={
              countryCode
            }
            onChange={
              setCountryCode
            }
            error={
              fieldErrors
                .countryCode?.[0]
            }
            disabled={loading}
          />

          <CurrencyField
            value={currency}
            onChange={
              setCurrency
            }
            error={
              fieldErrors
                .currency?.[0]
            }
            disabled={loading}
          />
        </div>

        <MobileWalletProviderField
          value={
            walletProvider
          }
          onChange={
            setWalletProvider
          }
          error={
            fieldErrors
              .walletProvider?.[0]
          }
          disabled={loading}
        />

        <label className="block">
          <span className="text-sm font-bold text-slate-900">
            Wallet identifier
          </span>

          <span className="mt-1 block text-xs leading-5 text-slate-500">
            Enter the identifier used by the selected wallet provider, such as an email address, phone number or wallet ID.
          </span>

          <input
            type="text"
            value={
              walletIdentifier
            }
            onChange={(
              event,
            ) =>
              setWalletIdentifier(
                event.target.value,
              )
            }
            disabled={loading}
            autoComplete="off"
            spellCheck={false}
            placeholder="Email, phone number or wallet ID"
            aria-invalid={
              Boolean(
                fieldErrors
                  .walletIdentifier
                  ?.[0],
              )
            }
            className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
          />

          {fieldErrors
            .walletIdentifier
            ?.[0] ? (
            <span className="mt-1 block text-xs font-medium text-red-600">
              {
                fieldErrors
                  .walletIdentifier[0]
              }
            </span>
          ) : null}
        </label>

        <DestinationNicknameField
          value={nickname}
          onChange={
            setNickname
          }
          error={
            fieldErrors
              .nickname?.[0]
          }
          disabled={loading}
        />

        <SetDefaultCheckbox
          checked={isDefault}
          onChange={
            setIsDefault
          }
          disabled={loading}
        />

        {error ? (
          <p
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          >
            {error}
          </p>
        ) : null}
      </DestinationFormShell>
    </form>
  );
}
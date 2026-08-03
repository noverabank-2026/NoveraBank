"use client";

import { useState } from "react";

import AccountHolderField from "@/components/withdraw/destination-forms/account-holder-field";
import BankNameField from "@/components/withdraw/destination-forms/bank-name-field";
import BicField from "@/components/withdraw/destination-forms/bic-field";
import CountryField from "@/components/withdraw/destination-forms/country-field";
import CurrencyField from "@/components/withdraw/destination-forms/currency-field";
import DestinationFormShell from "@/components/withdraw/destination-forms/destination-form-shell";
import DestinationNicknameField from "@/components/withdraw/destination-forms/destination-nickname-field";
import DestinationSubmitButton from "@/components/withdraw/destination-forms/destination-submit-button";
import IbanField from "@/components/withdraw/destination-forms/iban-field";
import SetDefaultCheckbox from "@/components/withdraw/destination-forms/set-default-checkbox";
import { useAddBankDestination } from "@/hooks/withdraw/use-add-bank-destination";
import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type BankDestinationFormProps = {
  defaultCountryCode?: string;
  defaultCurrency?: string;
  onSuccess: (destination: WithdrawalDestinationView) => void;
  onBack?: () => void;
};

export default function BankDestinationForm({
  defaultCountryCode = "DE",
  defaultCurrency = "EUR",
  onSuccess,
  onBack,
}: BankDestinationFormProps) {
  const [accountHolderName, setAccountHolderName] = useState("");
  const [countryCode, setCountryCode] = useState(defaultCountryCode);
  const [currency, setCurrency] = useState(defaultCurrency);
  const [bankName, setBankName] = useState("");
  const [iban, setIban] = useState("");
  const [bic, setBic] = useState("");
  const [nickname, setNickname] = useState("");
  const [isDefault, setIsDefault] = useState(true);

  const {
    addBankDestination,
    loading,
    error,
    fieldErrors,
  } = useAddBankDestination();

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    const destination = await addBankDestination({
      accountHolderName,
      countryCode,
      currency,
      bankName: bankName || null,
      iban,
      bic: bic || null,
      nickname: nickname || null,
      isDefault,
    });

    if (destination) {
      onSuccess(destination);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DestinationFormShell
        title="Add bank account"
        description="Add the external bank account that should receive your withdrawal."
        onBack={onBack}
        footer={
          <DestinationSubmitButton
            label="Save bank account"
            loading={loading}
            disabled={
              !accountHolderName.trim() ||
              !countryCode ||
              !currency ||
              !iban.trim()
            }
          />
        }
      >
        <AccountHolderField
          value={accountHolderName}
          onChange={setAccountHolderName}
          error={fieldErrors.accountHolderName?.[0]}
          disabled={loading}
        />

        <div className="grid grid-cols-2 gap-3">
          <CountryField
            value={countryCode}
            onChange={setCountryCode}
            error={fieldErrors.countryCode?.[0]}
            disabled={loading}
          />
          <CurrencyField
            value={currency}
            onChange={setCurrency}
            error={fieldErrors.currency?.[0]}
            disabled={loading}
          />
        </div>

        <BankNameField
          value={bankName}
          onChange={setBankName}
          error={fieldErrors.bankName?.[0]}
          disabled={loading}
        />

        <IbanField
          value={iban}
          onChange={setIban}
          error={fieldErrors.iban?.[0]}
          disabled={loading}
        />

        <BicField
          value={bic}
          onChange={setBic}
          error={fieldErrors.bic?.[0]}
          disabled={loading}
        />

        <DestinationNicknameField
          value={nickname}
          onChange={setNickname}
          error={fieldErrors.nickname?.[0]}
          disabled={loading}
        />

        <SetDefaultCheckbox
          checked={isDefault}
          onChange={setIsDefault}
          disabled={loading}
        />

        {error ? (
          <p role="alert" className="text-sm font-semibold text-red-600">
            {error}
          </p>
        ) : null}
      </DestinationFormShell>
    </form>
  );
}

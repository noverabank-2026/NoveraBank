"use client";

import { useState } from "react";

import AccountHolderField from "@/components/withdraw/destination-forms/account-holder-field";
import CardProviderField from "@/components/withdraw/destination-forms/card-provider-field";
import CountryField from "@/components/withdraw/destination-forms/country-field";
import CurrencyField from "@/components/withdraw/destination-forms/currency-field";
import DestinationFormShell from "@/components/withdraw/destination-forms/destination-form-shell";
import DestinationNicknameField from "@/components/withdraw/destination-forms/destination-nickname-field";
import DestinationSubmitButton from "@/components/withdraw/destination-forms/destination-submit-button";
import SetDefaultCheckbox from "@/components/withdraw/destination-forms/set-default-checkbox";
import { useAddCardDestination } from "@/hooks/withdraw/use-add-card-destination";
import type {
  PaymentCardBrand,
  WithdrawalDestinationView,
} from "@/lib/withdraw/destinations/types";

type CardDestinationFormProps = {
  defaultCountryCode?: string;
  defaultCurrency?: string;
  onSuccess: (destination: WithdrawalDestinationView) => void;
  onBack?: () => void;
};

export default function CardDestinationForm({
  defaultCountryCode = "DE",
  defaultCurrency = "EUR",
  onSuccess,
  onBack,
}: CardDestinationFormProps) {
  const [accountHolderName, setAccountHolderName] = useState("");
  const [countryCode, setCountryCode] = useState(defaultCountryCode);
  const [currency, setCurrency] = useState(defaultCurrency);
  const [cardBrand, setCardBrand] =
    useState<PaymentCardBrand>("VISA");
  const [cardLast4, setCardLast4] = useState("");
  const [cardExpiryMonth, setCardExpiryMonth] = useState("");
  const [cardExpiryYear, setCardExpiryYear] = useState("");
  const [providerToken, setProviderToken] = useState("");
  const [nickname, setNickname] = useState("");
  const [isDefault, setIsDefault] = useState(true);

  const {
    addCardDestination,
    loading,
    error,
    fieldErrors,
  } = useAddCardDestination();

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    const destination = await addCardDestination({
      accountHolderName,
      countryCode,
      currency,
      cardBrand,
      cardLast4,
      cardExpiryMonth: Number(cardExpiryMonth),
      cardExpiryYear: Number(cardExpiryYear),
      providerToken,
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
        title="Add payment card"
        description="Only tokenized cards are accepted. Never store or submit a CVC in Novera."
        onBack={onBack}
        footer={
          <DestinationSubmitButton
            label="Save payment card"
            loading={loading}
            disabled={
              !accountHolderName.trim() ||
              cardLast4.length !== 4 ||
              !cardExpiryMonth ||
              !cardExpiryYear ||
              !providerToken.trim()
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

        <CardProviderField
          value={cardBrand}
          onChange={setCardBrand}
          error={fieldErrors.cardBrand?.[0]}
          disabled={loading}
        />

        <label className="block">
          <span className="text-sm font-bold text-slate-900">
            Last four digits
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={cardLast4}
            onChange={(event) =>
              setCardLast4(
                event.target.value.replace(/\D/g, "").slice(0, 4),
              )
            }
            disabled={loading}
            placeholder="1234"
            className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
          />
          {fieldErrors.cardLast4?.[0] ? (
            <span className="mt-1 block text-xs font-medium text-red-600">
              {fieldErrors.cardLast4[0]}
            </span>
          ) : null}
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-bold text-slate-900">
              Expiry month
            </span>
            <input
              type="number"
              min={1}
              max={12}
              value={cardExpiryMonth}
              onChange={(event) => setCardExpiryMonth(event.target.value)}
              disabled={loading}
              placeholder="08"
              className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </label>

          <label className="block">
            <span className="text-sm font-bold text-slate-900">
              Expiry year
            </span>
            <input
              type="number"
              min={new Date().getFullYear()}
              value={cardExpiryYear}
              onChange={(event) => setCardExpiryYear(event.target.value)}
              disabled={loading}
              placeholder="2029"
              className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-bold text-slate-900">
            Provider token
          </span>
          <input
            type="password"
            value={providerToken}
            onChange={(event) => setProviderToken(event.target.value)}
            disabled={loading}
            autoComplete="off"
            placeholder="Token returned by your payment provider"
            className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
          />
          {fieldErrors.providerToken?.[0] ? (
            <span className="mt-1 block text-xs font-medium text-red-600">
              {fieldErrors.providerToken[0]}
            </span>
          ) : null}
        </label>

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

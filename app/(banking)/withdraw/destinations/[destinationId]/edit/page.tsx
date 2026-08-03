"use client";

import { ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import DestinationError from "@/components/withdraw/destinations/destination-error";
import DestinationLoading from "@/components/withdraw/destinations/destination-loading";
import DestinationSubmitButton from "@/components/withdraw/destination-forms/destination-submit-button";
import SetDefaultCheckbox from "@/components/withdraw/destination-forms/set-default-checkbox";
import { useUpdateWithdrawDestination } from "@/hooks/withdraw/use-update-withdraw-destination";
import { useWithdrawDestination } from "@/hooks/withdraw/use-withdraw-destination";

export default function EditWithdrawDestinationPage() {
  const router = useRouter();
  const params = useParams<{
    destinationId: string;
  }>();

  const {
    destination,
    loading,
    error,
    refresh,
  } = useWithdrawDestination(
    params.destinationId,
  );

  const {
    updateDestination,
    loading: saving,
    error: saveError,
  } = useUpdateWithdrawDestination();

  const [nickname, setNickname] = useState("");
  const [accountHolderName, setAccountHolderName] =
    useState("");
  const [countryCode, setCountryCode] =
    useState("");
  const [currency, setCurrency] =
    useState("");
  const [bankName, setBankName] =
    useState("");
  const [bic, setBic] =
    useState("");
  const [walletProvider, setWalletProvider] =
    useState("");
  const [walletIdentifier, setWalletIdentifier] =
    useState("");
  const [isDefault, setIsDefault] =
    useState(false);

  useEffect(() => {
    if (!destination) {
      return;
    }

    setNickname(destination.nickname ?? "");
    setAccountHolderName(
      destination.accountHolderName,
    );
    setCountryCode(destination.countryCode);
    setCurrency(destination.currency);
    setBankName(destination.bankName ?? "");
    setBic(destination.bic ?? "");
    setWalletProvider(
      destination.walletProvider ?? "",
    );
    setWalletIdentifier("");
    setIsDefault(destination.isDefault);
  }, [destination]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    const updated = await updateDestination({
      destinationId: params.destinationId,
      input: {
        nickname: nickname || null,
        accountHolderName,
        countryCode,
        currency,
        bankName: bankName || null,
        bic: bic || null,
        walletProvider:
          walletProvider
            ? (walletProvider as never)
            : null,
        walletIdentifier:
          walletIdentifier || undefined,
        isDefault,
      },
    });

    if (updated) {
      router.replace(
        `/withdraw/destinations/${updated.id}`,
      );
    }
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 pb-20 pt-5">
      <header className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="inline-flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-950">
            Edit destination
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update non-sensitive destination information.
          </p>
        </div>
      </header>

      <section className="mt-7">
        {loading ? (
          <DestinationLoading />
        ) : error ? (
          <DestinationError
            message={error}
            onRetry={() => void refresh()}
          />
        ) : destination ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {[
              ["Nickname", nickname, setNickname],
              [
                "Account holder name",
                accountHolderName,
                setAccountHolderName,
              ],
              [
                "Country code",
                countryCode,
                setCountryCode,
              ],
              ["Currency", currency, setCurrency],
              ["Bank name", bankName, setBankName],
              ["BIC / SWIFT", bic, setBic],
              [
                "Wallet provider",
                walletProvider,
                setWalletProvider,
              ],
              [
                "New wallet identifier",
                walletIdentifier,
                setWalletIdentifier,
              ],
            ].map(([label, value, setter]) => (
              <label
                key={label as string}
                className="block"
              >
                <span className="text-sm font-bold text-slate-900">
                  {label as string}
                </span>
                <input
                  type="text"
                  value={value as string}
                  onChange={(event) =>
                    (
                      setter as React.Dispatch<
                        React.SetStateAction<string>
                      >
                    )(event.target.value)
                  }
                  className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                />
              </label>
            ))}

            <SetDefaultCheckbox
              checked={isDefault}
              onChange={setIsDefault}
              disabled={saving}
            />

            {saveError ? (
              <p role="alert" className="text-sm font-semibold text-red-600">
                {saveError}
              </p>
            ) : null}

            <DestinationSubmitButton
              label="Save changes"
              loading={saving}
              disabled={
                !accountHolderName.trim() ||
                countryCode.length !== 2 ||
                currency.length !== 3
              }
            />
          </form>
        ) : null}
      </section>
    </main>
  );
}
